static const float TAU = 6.28318531;

float2 modf2(float2 x, float2 y) { return x - y * floor(x / y); }

float4 shade(float2 fragCoord, float2 res, float time) {
    // The iterated warp expects coordinates around -250, as in the classic formulation; a 0..10 range blows the result out to white.
    float2 p = modf2(fragCoord / res.y * TAU, float2(TAU, TAU)) - 250.0;
    float2 i = p; float c = 1.0; float inten = 0.005;
    for (int n = 0; n < 5; n++) {
        float tt = (time * 0.5 + 23.0) * (1.0 - 3.5 / float(n + 1));
        i = p + float2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
        c += 1.0 / length(float2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
    }
    c /= 5.0; c = 1.17 - pow(c, 1.4);
    float v = pow(abs(c), 8.0);
    float3 col = saturate(float3(0.0, 0.35, 0.5) + float3(v, v, v) * float3(0.8, 1.0, 1.0));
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
