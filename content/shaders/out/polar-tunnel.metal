#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 rot_0(float2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float3 palette_0(float t_0, float3 a_1, float3 b_0, float3 c_1, float3 d_0)
{
    return a_1 + b_0 * cos(float3(6.2831854820251465f)  * (c_1 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = rot_0((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , time_0 * 0.20000000298023224f);
    float r_0 = length(uv_0);
    float z_0 = 0.40000000596046448f / r_0 + time_0 * 0.80000001192092896f;
    return float4(rainbow_0(z_0 * 0.10000000149011612f) * float3((0.60000002384185791f + 0.40000000596046448f * ((step(0.5f, fract(z_0)) * 2.0f - 1.0f) * (step(0.5f, fract(atan2(uv_0.y, uv_0.x) / 6.2831854820251465f * 8.0f)) * 2.0f - 1.0f))))  * float3(smoothstep(0.0f, 0.60000002384185791f, r_0)) , 1.0f);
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

