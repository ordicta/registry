#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = fragCoord_0 / float2(res_0.y)  * float2(4.0f) ;
    float _S1 = uv_0.x;
    float _S2 = uv_0.y;
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return float4(palette_0((sin(_S1 + time_0) + sin(_S2 * 0.80000001192092896f + time_0 * 1.2999999523162842f) + sin((_S1 + _S2) * 0.69999998807907104f + time_0 * 0.69999998807907104f) + sin(length(uv_0 - float2(2.0f + sin(time_0 * 0.5f) * 2.0f, 2.0f + cos(time_0 * 0.30000001192092896f) * 2.0f)) * 2.0f - time_0)) * 0.25f, _S3, _S3, float3(1.0f, 0.69999998807907104f, 0.40000000596046448f), float3(0.0f, 0.15000000596046448f, 0.20000000298023224f)), 1.0f);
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
    float _S4 = pos_0.x;
    float _S5;
    if((u_1->flipY_0) > 0.5f)
    {
        _S5 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    pixelOutput_0 _S6 = { shade_0(float2(_S4, _S5), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S6;
}

