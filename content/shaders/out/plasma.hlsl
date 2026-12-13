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
float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465f * (c_0 * t_0 + d_0));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 uv_0 = fragCoord_0 / res_0.y * 4.0f;
    float _S1 = uv_0.x;
    float _S2 = uv_0.y;
    float3 _S3 = float3(0.5f, 0.5f, 0.5f);
    return float4(palette_0((sin(_S1 + time_1) + sin(_S2 * 0.80000001192092896f + time_1 * 1.2999999523162842f) + sin((_S1 + _S2) * 0.69999998807907104f + time_1 * 0.69999998807907104f) + sin(length(uv_0 - float2(2.0f + sin(time_1 * 0.5f) * 2.0f, 2.0f + cos(time_1 * 0.30000001192092896f) * 2.0f)) * 2.0f - time_1)) * 0.25f, _S3, _S3, float3(1.0f, 0.69999998807907104f, 0.40000000596046448f), float3(0.0f, 0.15000000596046448f, 0.20000000298023224f)), 1.0f);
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

