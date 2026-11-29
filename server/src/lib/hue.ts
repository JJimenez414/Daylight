import {z} from "zod";
import {config} from "../config.js";
import {HttpError} from "./http-error.js"
import { Agent, fetch } from "undici";

const hueLightSchema = z.object({
    id: z.string(),
    metadata: z.object({ name: z.string() })
});

const hueResponseSchem = z.object({
    errors: z.array(z.object({ description : z.string() })),
    data: z.array(hueLightSchema)
});

export type BridgeLight = {
    hueId: string;
    name: string;
};

export type LightStateChange = {
    on ?: boolean;
    brightness?: number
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
        });
    
    if (!res.ok) {
        throw new HttpError(502, `Hue bridge call failed: ${res.status}`)
    }
    
    const body = hueResponseSchem.parse(await res.json());

    return body.data.map((light) => ({
        hueId: light.id,
        name: light.metadata.name,
    }));
}

export async function setBridgeLightState(hueId: string, change: LightStateChange) {
    const body: Record<string, unknown> = {};
    if (change.on !== undefined) body.on = {on: change.on};
    if (change.brightness !== undefined) body.dimming = {brightness: change.brightness};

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