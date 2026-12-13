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

float mapG_0(float3 p_1)
{
    return (abs(dot(sin(p_1), cos(p_1.yzx))) - 0.20000000298023224f) * 0.5f;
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

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float3 ro_0 = float3(0.0f, 0.0f, time_0 * 0.80000001192092896f);
    float3 _S4 = normalize(float3((float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) , 1.2999999523162842f));
    thread float3 rd_0 = _S4;
    rd_0.xy = rot_0(_S4.xy, time_0 * 0.10000000149011612f);
    int i_0 = int(0);
    float t_2 = 0.0f;
    for(;;)
    {
        if(i_0 < int(100))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float d_1 = mapG_0(ro_0 + rd_0 * float3(t_2) );
        if(d_1 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float t_3 = t_2 + d_1;
        if(t_3 > 20.0f)
        {
            hit_0 = 0.0f;
            t_2 = t_3;
            break;
        }
        i_0 = i_0 + int(1);
        t_2 = t_3;
    }
    float3 _S5 = float3(0.019999999552965164f, 0.019999999552965164f, 0.05000000074505806f);
    float3 col_0;
    if(hit_0 > 0.5f)
    {
        float3 p_2 = ro_0 + rd_0 * float3(t_2) ;
        float3 _S6 = float3(0.0020000000949949026f, 0.0f, 0.0f);
        float3 _S7 = float3(0.0f, 0.0020000000949949026f, 0.0f);
        float3 _S8 = float3(0.0f, 0.0f, 0.0020000000949949026f);
        col_0 = mix(rainbow_0(p_2.z * 0.05000000074505806f + 0.30000001192092896f) * float3((0.5f + 0.5f * dot(normalize(float3(mapG_0(p_2 + _S6) - mapG_0(p_2 - _S6), mapG_0(p_2 + _S7) - mapG_0(p_2 - _S7), mapG_0(p_2 + _S8) - mapG_0(p_2 - _S8))), normalize(float3(0.30000001192092896f, 0.80000001192092896f, -0.5f))))) , _S5, float3((1.0f - exp(-0.11999999731779099f * t_2))) );
    }
    else
    {
        col_0 = _S5;
    }
    return float4(gammaOut_0(col_0), 1.0f);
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
    pixelOutput_0 _S11 = { shade_0(float2(_S9, _S10), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S11;
}

