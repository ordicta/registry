static const float PI = 3.14159265;

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float2 lc = 0.6 * float2(sin(time * 0.7), cos(time * 0.5));
    float2 d = uv - lc;
    uv += d * 0.6 * exp(-dot(d, d) * 6.0);
    float2 g = uv * 6.0;
    float s = sin(g.x * PI) * sin(g.y * PI);
    float w = fwidth(s);
    float c = smoothstep(-w, w, s);
    float3 col = lerp(float3(0.1, 0.1, 0.15), float3(0.95, 0.9, 0.8), c);
    col *= 1.0 - 0.3 * exp(-dot(d, d) * 6.0);
    return float4(col, 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
