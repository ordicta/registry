#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float bayer2_0(float2 a_0)
{
    float2 _S1 = floor(a_0);
    float _S2 = _S1.y;
    return fract(_S1.x * 0.5f + _S2 * _S2 * 0.75f);
}

float bayer8_0(float2 a_1)
{
    return (bayer2_0(float2(0.25f)  * a_1) * 0.25f + bayer2_0(float2(0.5f)  * a_1)) * 0.25f + bayer2_0(a_1);
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = fragCoord_0 / res_0;
    return float4(mix(float3(0.079999998211860657f, 0.059999998658895493f, 0.15999999642372131f), float3(0.98000001907348633f, 0.75f, 0.44999998807907104f), float3((floor((0.5f + 0.5f * sin(uv_0.x * 3.0f + time_0 * 0.60000002384185791f) * cos(uv_0.y * 2.0f - time_0 * 0.40000000596046448f)) * 3.0f + bayer8_0(floor(fragCoord_0 / float2(2.0f) ))) / 3.0f)) ), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S3 = pos_0.x;
    float _S4;
    if((u_1->flipY_0) > 0.5f)
    {
        _S4 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    pixelOutput_0 _S5 = { shade_0(float2(_S3, _S4), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S5;
}

