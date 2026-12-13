static const float TAU = 6.28318531;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float sdBox(float3 p, float3 b) { float3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.05; }
float mapB(float3 p, float time) {
    float3 c = float3(2.0, 2.0, 2.0);
    float3 id = floor(p / c + 0.5);
    float3 q = p - c * id;
    q.xy = rot(q.xy, time * 0.5 + id.z);
    q.yz = rot(q.yz, time * 0.3 + id.x);
    return sdBox(q, float3(0.35, 0.35, 0.35));
}
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(1.0, 1.0, time); float3 rd = normalize(float3(uv, 1.2));
    float t = 0.0; float steps = 0.0;
    for (int i = 0; i < 80; i++) { float d = mapB(ro + rd * t, time); if (d < 0.001 || t > 30.0) break; t += d; steps += 1.0; }
    float ao = 1.0 - steps / 80.0;
    float3 col = rainbow(t * 0.03 + 0.6) * ao * ao;
    col = lerp(col, float3(0.0, 0.0, 0.0), 1.0 - exp(-0.06 * t));
    return float4(gammaOut(col), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
