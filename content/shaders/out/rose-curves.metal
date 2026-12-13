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

float3 tonemap_0(float3 c_2)
{
    float3 _S4 = max(c_2, float3(0.0f) );
    return _S4 / (float3(1.0f)  + _S4);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 _S5 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 _S6 = float3(0.0f, 0.0f, 0.019999999552965164f);
    int i_0 = int(0);
    float3 col_0 = _S6;
    for(;;)
    {
        if(i_0 < int(3))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float2 q_0 = rot_0(_S5, time_0 * (0.20000000298023224f + fi_0 * 0.15000000596046448f));
        float3 col_1 = col_0 + rainbow_0(fi_0 * 0.30000001192092896f + time_0 * 0.05000000074505806f) * float3(0.0060000000521540642f)  / float3((abs(length(q_0) - 0.80000001192092896f * abs(cos((3.0f + fi_0 * 2.0f) * atan2(q_0.y, q_0.x) * 0.5f))) + 0.004999999888241291f)) ;
        i_0 = i_0 + int(1);
        col_0 = col_1;
    }
    return float4(gammaOut_0(tonemap_0(col_0)), 1.0f);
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
    float _S7 = pos_0.x;
    float _S8;
    if((u_1->flipY_0) > 0.5f)
    {
        _S8 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    pixelOutput_0 _S9 = { shade_0(float2(_S7, _S8), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S9;
}

