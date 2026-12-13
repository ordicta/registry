static const float PI = 3.14159265;

float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float stripes(float2 p, float a) { float x = rot(p, a).x * 40.0; float w = fwidth(x); return smoothstep(-w, w, sin(x * PI) ); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float s = stripes(uv, 0.0) * stripes(uv + float2(sin(time * 0.3) * 0.1, 0.0), 0.05 + 0.03 * sin(time * 0.2));
    float3 col = lerp(float3(0.05, 0.05, 0.08), float3(0.9, 0.85, 0.75), s);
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
