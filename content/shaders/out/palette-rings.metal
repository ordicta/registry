#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S1 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S1, _S1, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float d_1 = length((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) );
    return float4(rainbow_0(d_1 * 0.80000001192092896f - time_0 * 0.15000000596046448f) * float3((0.75f + 0.25f * sin(18.0f * d_1 - time_0 * 3.0f)))  * float3(smoothstep(1.7999999523162842f, 0.20000000298023224f, d_1)) , 1.0f);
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
    float _S2 = pos_0.x;
    float _S3;
    if((u_1->flipY_0) > 0.5f)
    {
        _S3 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S3 = pos_0.y;
    }
    pixelOutput_0 _S4 = { shade_0(float2(_S2, _S3), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S4;
}

