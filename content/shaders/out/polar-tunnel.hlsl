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
    return a_1 + b_0 * cos(6.2831854820251465f * (c_1 * t_0 + d_0));
}

float3 rainbow_0(float t_1)
{
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 uv_0 = rot_0((2.0f * fragCoord_0 - res_0) / res_0.y, time_1 * 0.20000000298023224f);
    float r_0 = length(uv_0);
    float z_0 = 0.40000000596046448f / r_0 + time_1 * 0.80000001192092896f;
    return float4(rainbow_0(z_0 * 0.10000000149011612f) * (0.60000002384185791f + 0.40000000596046448f * ((step(0.5f, frac(z_0)) * 2.0f - 1.0f) * (step(0.5f, frac(atan2(uv_0.y, uv_0.x) / 6.2831854820251465f * 8.0f)) * 2.0f - 1.0f))) * smoothstep(0.0f, 0.60000002384185791f, r_0), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S4 = pos_0.x;
    float _S5;
    if((u_0.flipY_0) > 0.5f)
    {
        _S5 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    return shade_0(float2(_S4, _S5), u_0.resolution_0, u_0.time_0);
}

