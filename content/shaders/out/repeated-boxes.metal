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

float sdBox_0(float3 p_1, float3 b_0)
{
    float3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, float3(0.0f) )) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f) - 0.05000000074505806f;
}

float mapB_0(float3 p_2, float time_0)
{
    float3 c_1 = float3(2.0f, 2.0f, 2.0f);
    float3 id_0 = floor(p_2 / c_1 + float3(0.5f) );
    float3 _S3 = p_2 - c_1 * id_0;
    thread float3 q_1 = _S3;
    q_1.xy = rot_0(_S3.xy, time_0 * 0.5f + id_0.z);
    q_1.yz = rot_0(q_1.yz, time_0 * 0.30000001192092896f + id_0.x);
    return sdBox_0(q_1, float3(0.34999999403953552f, 0.34999999403953552f, 0.34999999403953552f));
}

float3 palette_0(float t_0, float3 a_1, float3 b_1, float3 c_2, float3 d_0)
{
    return a_1 + b_1 * cos(float3(6.2831854820251465f)  * (c_2 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S4 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S4, _S4, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float3 _S5 = float3(1.0f, 1.0f, time_1);
    float3 _S6 = normalize(float3((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.2000000476837158f));
    int i_0 = int(0);
    float t_2 = 0.0f;
    float steps_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(80))
        {
        }
        else
        {
            break;
        }
        float d_1 = mapB_0(_S5 + _S6 * float3(t_2) , time_1);
        bool _S7;
        if(d_1 < 0.0010000000474974513f)
        {
            _S7 = true;
        }
        else
        {
            _S7 = t_2 > 30.0f;
        }
        if(_S7)
        {
            break;
        }
        float t_3 = t_2 + d_1;
        float steps_1 = steps_0 + 1.0f;
        i_0 = i_0 + int(1);
        t_2 = t_3;
        steps_0 = steps_1;
    }
    float3 _S8 = float3((1.0f - steps_0 / 80.0f)) ;
    return float4(gammaOut_0(mix(rainbow_0(t_2 * 0.029999999329447746f + 0.60000002384185791f) * _S8 * _S8, float3(0.0f, 0.0f, 0.0f), float3((1.0f - exp(-0.059999998658895493f * t_2))) )), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_2;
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
    float _S9 = pos_0.x;
    float _S10;
    if((u_1->flipY_0) > 0.5f)
    {
        _S10 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    pixelOutput_0 _S11 = { shade_0(float2(_S9, _S10), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_2) };
    return _S11;
}

