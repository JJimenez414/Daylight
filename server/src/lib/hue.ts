import {z} from "zod";
import {config} from "../config.js";
import {HttpError} from "./http-error.js"
import { Agent, fetch } from "undici";

const hueLightSchema = z.object({
    id: z.string(),
    metadata: z.object({ name: z.string() }),
    // Live state. Optional: e.g. a smart plug has no dimming or color temperature
    on: z.object({ on: z.boolean() }).optional(),
    dimming: z.object({ brightness: z.number() }).optional(),
    // mirek is null while the lamp is showing a color instead of a white
    color_temperature: z.object({ mirek: z.number().nullable() }).optional(),
});

const hueResponseSchem = z.object({
    errors: z.array(z.object({ description : z.string() })),
    data: z.array(hueLightSchema)
});

export type BridgeLight = {
    hueId: string;
    name: string;
    on: boolean;
    brightness: number; // 0-100, rounded
    kelvin: number | null; // null when the lamp isn't in white mode
};

export type LightStateChange = {
    on?: boolean;
    brightness?: number; // 1-100
    kelvin?: number; // 2000-6500; sent to the bridge as mirek
    transitionMs?: number; // fade duration; 0 = instant
}

const hueAgent = new Agent({
  connect: { rejectUnauthorized: false },
});

export async function getBridgeLights(): Promise<BridgeLight[]> {

    if (!config.HUE_BRIDGE_IP || !config.HUE_BRIDGE_KEY) {
        throw new HttpError(500, "Bridge Key or IP are not configured.")
    }

    const res = await fetch(`https://${config.HUE_BRIDGE_IP}/clip/v2/resource/light`, {
            headers : { "hue-application-key" : config.HUE_BRIDGE_KEY},
            dispatcher: hueAgent,
            signal: AbortSignal.timeout(5000), // give up after 5s if the bridge doesn't answer
        });
    
    if (!res.ok) {
        throw new HttpError(502, `Hue bridge call failed: ${res.status}`)
    }
    
    const body = hueResponseSchem.parse(await res.json());

    return body.data.map((light) => {
        const mirek = light.color_temperature?.mirek;
        return {
            hueId: light.id,
            name: light.metadata.name,
            on: light.on?.on ?? false,
            brightness: Math.round(light.dimming?.brightness ?? 0),
            // Hue measures color temperature in mirek; kelvin = 1,000,000 / mirek
            kelvin: mirek ? Math.round(1_000_000 / mirek) : null,
        };
    });
}

export async function setBridgeLightState(hueId: string, change: LightStateChange) {
    const body: Record<string, unknown> = {};
    if (change.on !== undefined) body.on = {on: change.on};
    if (change.brightness !== undefined) body.dimming = {brightness: change.brightness};
    if (change.kelvin !== undefined) {
        // Hue measures color temperature in mirek (1,000,000 / kelvin), within 153-500
        const mirek = Math.round(1_000_000 / change.kelvin);
        body.color_temperature = { mirek: Math.min(500, Math.max(153, mirek)) };
    }
    if (change.transitionMs !== undefined) body.dynamics = { duration: change.transitionMs };

    const res = await fetch(`https://${config.HUE_BRIDGE_IP}/clip/v2/resource/light/${hueId}`, {
        method: "PUT",
        headers : { 
            "hue-application-key" : config.HUE_BRIDGE_KEY,
            "Content-Type": "application/json",
        }, 
        body: JSON.stringify(body),
        dispatcher: hueAgent,
    });

    if (!res.ok) {
        throw new HttpError(502, `Hue bridge call failed: ${res.status}`)
    }
}