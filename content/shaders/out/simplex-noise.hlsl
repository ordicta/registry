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
float2 mod289v2_0(float2 x_0)
{
    return x_0 - floor(x_0 * 0.0034602077212184668f) * 289.0f;
}

float3 mod289v3_0(float3 x_1)
{
    return x_1 - floor(x_1 * 0.0034602077212184668f) * 289.0f;
}

float3 permute3_0(float3 x_2)
{
    return mod289v3_0((x_2 * 34.0f + 1.0f) * x_2);
}

float simplex2_0(float2 v_0)
{
    float2 i_0 = floor(v_0 + dot(v_0, float2(0.3660254180431366f, 0.3660254180431366f)));
    float2 x0_0 = v_0 - i_0 + dot(i_0, float2(0.21132487058639526f, 0.21132487058639526f));
    float _S1 = x0_0.x;
    float _S2 = x0_0.y;
    float2 i1_0;
    if(_S1 > _S2)
    {
        i1_0 = float2(1.0f, 0.0f);
    }
    else
    {
        i1_0 = float2(0.0f, 1.0f);
    }
    float4 _S3 = x0_0.xyxy + float4(0.21132487058639526f, 0.21132487058639526f, -0.57735025882720947f, -0.57735025882720947f);
    float4 x12_0 = _S3;
    float _S4 = i1_0.x;
    x12_0[int(0)] = _S3.x - _S4;
    float _S5 = i1_0.y;
    x12_0[1L] = x12_0.y - _S5;
    float2 i_1 = mod289v2_0(i_0);
    float3 _S6 = max(0.5f - float3(dot(x0_0, x0_0), dot(x12_0.xy, x12_0.xy), dot(x12_0.zw, x12_0.zw)), (float3)0.0f);
    float3 m_0 = _S6 * _S6;
    float3 x_3 = 2.0f * frac(permute3_0(permute3_0(i_1.y + float3(0.0f, _S5, 1.0f)) + i_1.x + float3(0.0f, _S4, 1.0f)) * float3(0.024390242993831635f, 0.024390242993831635f, 0.024390242993831635f)) - 1.0f;
    float3 h_0 = abs(x_3) - 0.5f;
    float3 a0_0 = x_3 - floor(x_3 + 0.5f);
    float3 m_1 = m_0 * m_0 * (1.7928428649902344f - 0.85373473167419434f * (a0_0 * a0_0 + h_0 * h_0));
    float3 g_0;
    g_0[int(0)] = a0_0.x * _S1 + h_0.x * _S2;
    g_0[1L] = a0_0.y * x12_0.x + h_0.y * x12_0.y;
    g_0[2L] = a0_0.z * x12_0.z + h_0.z * x12_0.w;
    return 130.0f * dot(m_1, g_0);
}

float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465f * (c_0 * t_0 + d_0));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float n_0 = simplex2_0((2.0f * fragCoord_0 - res_0) / res_0.y * 2.5f + float2(time_1 * 0.20000000298023224f, time_1 * 0.070000000298023224f)) * 0.5f + 0.5f;
    float3 _S7 = float3(0.5f, 0.5f, 0.5f);
    return float4(palette_0(n_0 * 0.89999997615814209f + 0.10000000149011612f, _S7, _S7, float3(1.0f, 1.0f, 0.5f), float3(0.80000001192092896f, 0.89999997615814209f, 0.30000001192092896f)) * (0.75f + 0.25f * n_0), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S8 = pos_0.x;
    float _S9;
    if((u_0.flipY_0) > 0.5f)
    {
        _S9 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    return shade_0(float2(_S8, _S9), u_0.resolution_0, u_0.time_0);
}

