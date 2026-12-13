float bayer2(float2 a) { a = floor(a); return frac(a.x * 0.5 + a.y * a.y * 0.75); }
float bayer8(float2 a) { return (bayer2(0.25 * a) * 0.25 + bayer2(0.5 * a)) * 0.25 + bayer2(a); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float g = 0.5 + 0.5 * sin(uv.x * 3.0 + time * 0.6) * cos(uv.y * 2.0 - time * 0.4);
    float q = floor(g * 3.0 + bayer8(floor(fragCoord / 2.0))) / 3.0;
    float3 col = lerp(float3(0.08, 0.06, 0.16), float3(0.98, 0.75, 0.45), q);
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
