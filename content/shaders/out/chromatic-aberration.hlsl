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
float3 caScene_0(float2 p_0, float t_0)
{
    float r_0 = length(p_0);
    float2 g_0 = abs(frac(p_0 * 2.0f + 0.5f) - 0.5f);
    return lerp(float3(0.039999999105930328f, 0.039999999105930328f, 0.059999998658895493f) + float3(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f) * smoothstep(0.059999998658895493f, 0.0f, abs(frac(r_0 * 4.0f - t_0 * 0.30000001192092896f) - 0.5f) - 0.30000001192092896f) * 0.80000001192092896f, float3(1.0f, 0.80000001192092896f, 0.20000000298023224f), (float3)(step(0.5f, frac(atan2(p_0.y, p_0.x) / 6.2831854820251465f * 24.0f + t_0 * 0.05000000074505806f)) * smoothstep(0.20000000298023224f, 0.25f, r_0) * smoothstep(1.6000000238418579f, 1.5f, r_0) * 0.34999999403953552f)) + smoothstep(0.029999999329447746f, 0.0f, min(g_0.x, g_0.y)) * 0.25f;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 uv_0 = fragCoord_0 / res_0;
    float _S1 = res_0.y;
    float2 p_1 = (2.0f * fragCoord_0 - res_0) / _S1;
    float2 fromC_0 = uv_0 - 0.5f;
    float3 col_0;
    float2 _S2 = fromC_0 * ((0.02500000037252903f + 0.019999999552965164f * sin(time_1 * 0.69999998807907104f)) * dot(fromC_0, fromC_0) * 4.0f);
    col_0[int(0)] = caScene_0((2.0f * (uv_0 + _S2) * res_0 - res_0) / _S1, time_1).x;
    col_0[1L] = caScene_0(p_1, time_1).y;
    col_0[2L] = caScene_0((2.0f * (uv_0 - _S2) * res_0 - res_0) / _S1, time_1).z;
    return float4(col_0, 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S3 = pos_0.x;
    float _S4;
    if((u_0.flipY_0) > 0.5f)
    {
        _S4 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    return shade_0(float2(_S3, _S4), u_0.resolution_0, u_0.time_0);
}

