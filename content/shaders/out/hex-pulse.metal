#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 modf2_0(float2 x_0, float2 y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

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
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y)  * float2(5.0f) ;
    float2 r_0 = float2(1.0f, 1.7320507764816284f);
    float2 h_0 = r_0 * float2(0.5f) ;
    float2 a_1 = modf2_0(uv_0, r_0) - h_0;
    float2 b_1 = modf2_0(uv_0 - h_0, r_0) - h_0;
    float2 gv_0;
    if((dot(a_1, a_1)) < (dot(b_1, b_1)))
    {
        gv_0 = a_1;
    }
    else
    {
        gv_0 = b_1;
    }
    float2 ag_0 = abs(gv_0);
    float _S2 = length(uv_0 - gv_0);
    float pulse_0 = 0.5f + 0.5f * sin(_S2 * 1.2000000476837158f - time_0 * 3.0f);
    return float4(mix(float3(0.019999999552965164f, 0.029999999329447746f, 0.059999998658895493f), rainbow_0(_S2 * 0.05000000074505806f + 0.5f) * float3((0.20000000298023224f + 0.80000001192092896f * pulse_0 * pulse_0)) , float3(smoothstep(0.5f, 0.44999998807907104f, max(dot(ag_0, normalize(r_0)), ag_0.x))) ), 1.0f);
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

