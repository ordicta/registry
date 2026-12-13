static const float TAU = 6.28318531;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

float mapG(float3 p) { return (abs(dot(sin(p), cos(p.yzx))) - 0.2) * 0.5; }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 ro = float3(0.0, 0.0, time * 0.8);
    float3 rd = normalize(float3(uv, 1.3));
    rd.xy = rot(rd.xy, time * 0.1);
    float t = 0.0; float hit = 0.0;
    for (int i = 0; i < 100; i++) { float d = mapG(ro + rd * t); if (d < 0.001) { hit = 1.0; break; } t += d; if (t > 20.0) break; }
    float3 col = float3(0.02, 0.02, 0.05);
    if (hit > 0.5) {
        float3 p = ro + rd * t; float2 e = float2(0.002, 0.0);
        float3 n = normalize(float3(mapG(p + e.xyy) - mapG(p - e.xyy), mapG(p + e.yxy) - mapG(p - e.yxy), mapG(p + e.yyx) - mapG(p - e.yyx)));
        float dif = 0.5 + 0.5 * dot(n, normalize(float3(0.3, 0.8, -0.5)));
        col = rainbow(p.z * 0.05 + 0.3) * dif;
        col = lerp(col, float3(0.02, 0.02, 0.05), 1.0 - exp(-0.12 * t));
    }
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
