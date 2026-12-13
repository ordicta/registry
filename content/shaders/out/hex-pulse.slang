static const float TAU = 6.28318531;

float2 modf2(float2 x, float2 y) { return x - y * floor(x / y); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y * 5.0;
    float2 r = float2(1.0, 1.7320508);
    float2 h = r * 0.5;
    float2 a = modf2(uv, r) - h;
    float2 b = modf2(uv - h, r) - h;
    float2 gv = dot(a, a) < dot(b, b) ? a : b;
    float2 id = uv - gv;
    float2 ag = abs(gv);
    float hx = max(dot(ag, normalize(float2(1.0, 1.7320508))), ag.x);
    float edge = smoothstep(0.5, 0.45, hx);
    float pulse = 0.5 + 0.5 * sin(length(id) * 1.2 - time * 3.0);
    float3 col = lerp(float3(0.02, 0.03, 0.06), rainbow(length(id) * 0.05 + 0.5) * (0.2 + 0.8 * pulse * pulse), edge);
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
