#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S2 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S2, _S2, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 p_1 = fragCoord_0 / float2(res_0.y)  * float2(8.0f)  + float2(time_0 * 0.20000000298023224f, 0.0f);
    float2 ip_0 = floor(p_1);
    thread float2 fp_0 = fract(p_1) - float2(0.5f) ;
    float _S3 = hash21_0(ip_0);
    if(_S3 > 0.5f)
    {
        fp_0.x = - fp_0.x;
    }
    float2 c_1;
    if((fp_0.x) > (- fp_0.y))
    {
        c_1 = float2(0.5f, 0.5f);
    }
    else
    {
        c_1 = float2(-0.5f, -0.5f);
    }
    float2 q_2 = fp_0 - c_1;
    return float4(mix(float3(0.05000000074505806f, 0.059999998658895493f, 0.10000000149011612f), rainbow_0(_S3 * 0.30000001192092896f + 0.55000001192092896f) * float3((0.60000002384185791f + 0.40000000596046448f * step(0.5f, fract(atan2(q_2.y, q_2.x) * 2.0f / 3.1415927410125732f * 2.0f - time_0 * 1.5f)))) , float3(smoothstep(0.11999999731779099f, 0.079999998211860657f, abs(length(q_2) - 0.5f))) ), 1.0f);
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

