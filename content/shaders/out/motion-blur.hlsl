#pragma pack_matrix(column_major)
#ifdef SLANG_HLSL_ENABLE_NVAPI
#include "nvHLSLExtns.h"
#endif

#ifndef __DXC_VERSION_MAJOR
// warning X3557: loop doesn't seem to do anything, forcing loop to unroll
#pragma warning(disable : 3557)
#endif

struct Uniforms_0
{
    float2 resolution_0;
    float time_0;
    float flipY_0;
};

cbuffer u_0 : register(b0)
{
    Uniforms_0 u_0;
}
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = frac(float3(_S1, p_0.y, _S1) * 0.1031000018119812f);
    float3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688f);
    return frac((q_1.x + q_1.y) * q_1.z);
}

float2 rot_0(float2 p_1, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S2 = p_1.x;
    float _S3 = p_1.y;
    return float2(c_0 * _S2 - s_0 * _S3, s_0 * _S2 + c_0 * _S3);
}

float sdBox3_0(float3 p_2, float3 b_0)
{
    float3 q_2 = abs(p_2) - b_0;
    return length(max(q_2, (float3)0.0f)) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 palette_0(float t_0, float3 a_1, float3 b_1, float3 c_1, float3 d_0)
{
    return a_1 + b_1 * cos(6.2831854820251465f * (c_1 * t_0 + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S4 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S4, _S4, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float3 mbScene_0(float2 p_3, float t_2)
{
    float3 _S5 = lerp(lerp(float3(0.079999998211860657f, 0.10000000149011612f, 0.15999999642372131f), float3(0.15999999642372131f, 0.20000000298023224f, 0.30000001192092896f), (float3)(p_3.y * 0.5f + 0.5f)) + 0.029999999329447746f * hash21_0(floor(p_3 * 3.0f)), float3(0.89999997615814209f, 0.85000002384185791f, 0.30000001192092896f), (float3)smoothstep(0.0099999997764825821f, -0.0099999997764825821f, sdBox3_0(float3(rot_0(p_3, t_2 * 3.0f), 0.0f), float3(1.1000000238418579f, 0.079999998211860657f, 1.0f))));
    int i_0 = int(0);
    float3 col_0 = _S5;
    for(;;)
    {
        if(i_0 < 5L)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S6 = -0.69999998807907104f + 0.34999999403953552f * fi_0;
        float2 c_2 = float2(-2.2000000476837158f + modf1_0(t_2 * (1.2000000476837158f + 0.30000001192092896f * fi_0) + fi_0 * 1.1000000238418579f, 4.4000000953674316f), _S6);
        c_2[1L] = -0.75f + 0.079999998211860657f * fi_0 + 0.0f * _S6;
        float3 _S7 = lerp(col_0, rainbow_0(fi_0 * 0.18000000715255737f), (float3)smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_3 - c_2) - 0.12999999523162842f));
        i_0 = i_0 + 1L;
        col_0 = _S7;
    }
    return lerp(col_0, float3(0.94999998807907104f, 0.30000001192092896f, 0.34999999403953552f), (float3)smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_3 - float2(1.6000000238418579f * cos(t_2 * 1.7000000476837158f), 0.55000001192092896f + 0.20000000298023224f * sin(t_2 * 3.4000000953674316f))) - 0.17000000178813934f));
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 _S8 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    float3 _S9 = float3(0.0f, 0.0f, 0.0f);
    int i_1 = int(0);
    float3 sum_0 = _S9;
    for(;;)
    {
        if(i_1 < 16L)
        {
        }
        else
        {
            break;
        }
        float3 sum_1 = sum_0 + mbScene_0(_S8, time_1 - 0.079999998211860657f + 0.15999999642372131f * float(i_1) / 15.0f);
        i_1 = i_1 + 1L;
        sum_0 = sum_1;
    }
    return float4(gammaOut_0(sum_0 / 16.0f), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S10 = pos_0.x;
    float _S11;
    if((u_0.flipY_0) > 0.5f)
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    return shade_0(float2(_S10, _S11), u_0.resolution_0, u_0.time_0);
}

