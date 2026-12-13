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
float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 uv_0 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    float2 d_0 = uv_0 - 0.60000002384185791f * float2(sin(time_1 * 0.69999998807907104f), cos(time_1 * 0.5f));
    float _S1 = exp(- dot(d_0, d_0) * 6.0f);
    float2 g_0 = (uv_0 + d_0 * 0.60000002384185791f * _S1) * 6.0f;
    float s_0 = sin(g_0.x * 3.1415927410125732f) * sin(g_0.y * 3.1415927410125732f);
    float w_0 = (fwidth((s_0)));
    return float4(lerp(float3(0.10000000149011612f, 0.10000000149011612f, 0.15000000596046448f), float3(0.94999998807907104f, 0.89999997615814209f, 0.80000001192092896f), (float3)smoothstep(- w_0, w_0, s_0)) * (1.0f - 0.30000001192092896f * _S1), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S2 = pos_0.x;
    float _S3;
    if((u_0.flipY_0) > 0.5f)
    {
        _S3 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S3 = pos_0.y;
    }
    return shade_0(float2(_S2, _S3), u_0.resolution_0, u_0.time_0);
}

