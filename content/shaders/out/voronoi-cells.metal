#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float2 hash22_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(float2 p_1)
{
    float _S2 = p_1.x;
    float3 q_2 = fract(float3(_S2, p_1.y, _S2) * float3(0.1031000018119812f) );
    float3 q_3 = q_2 + float3(dot(q_2, q_2.yzx + float3(33.330001831054688f) )) ;
    return fract((q_3.x + q_3.y) * q_3.z);
}

float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_0 * float3(t_0)  + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 p_2 = fragCoord_0 / float2(res_0.y)  * float2(6.0f) ;
    float2 _S4 = floor(p_2);
    float2 _S5 = fract(p_2);
    float2 _S6 = float2(0.0f, 0.0f);
    float d1_0 = 8.0f;
    float d2_0 = 8.0f;
    float2 id_0 = _S6;
    int j_0 = int(-1);
    for(;;)
    {
        if(j_0 <= int(1))
        {
        }
        else
        {
            break;
        }
        float d1_1 = d1_0;
        float d2_1 = d2_0;
        float2 id_1 = id_0;
        int i_0 = int(-1);
        for(;;)
        {
            if(i_0 <= int(1))
            {
            }
            else
            {
                break;
            }
            float2 g_0 = float2(float(i_0), float(j_0));
            float2 _S7 = _S4 + g_0;
            float d_1 = length(g_0 + (float2(0.5f)  + float2(0.40000000596046448f)  * sin(float2((time_0 * 0.80000001192092896f))  + float2(6.2831854820251465f)  * hash22_0(_S7))) - _S5);
            if(d_1 < d1_1)
            {
                float _S8 = d1_1;
                d1_1 = d_1;
                d2_1 = _S8;
                id_1 = _S7;
            }
            else
            {
                float d2_2;
                if(d_1 < d2_1)
                {
                    d2_2 = d_1;
                }
                else
                {
                    d2_2 = d2_1;
                }
                d2_1 = d2_2;
            }
            i_0 = i_0 + int(1);
        }
        int _S9 = j_0 + int(1);
        d1_0 = d1_1;
        d2_0 = d2_1;
        id_0 = id_1;
        j_0 = _S9;
    }
    return float4(rainbow_0(hash21_0(id_0) * 0.69999998807907104f + 0.10000000149011612f) * float3((0.55000001192092896f + 0.44999998807907104f * (1.0f - d1_0)))  * float3(smoothstep(0.019999999552965164f, 0.079999998211860657f, d2_0 - d1_0)) , 1.0f);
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
    float _S10 = pos_0.x;
    float _S11;
    if((u_1->flipY_0) > 0.5f)
    {
        _S11 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    pixelOutput_0 _S12 = { shade_0(float2(_S10, _S11), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S12;
}

