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
    float2 uv_0 = fragCoord_0 / res_0;
    float _S1 = uv_0.y;
    float _S2 = length((uv_0 - float2(0.5f, 0.55000001192092896f)) * float2(res_0.x / res_0.y, 1.0f));
    float3 _S3 = lerp(lerp(float3(1.0f, 0.55000001192092896f, 0.30000001192092896f), float3(0.25f, 0.10000000149011612f, 0.34999999403953552f), (float3)_S1) + float3(1.0f, 0.69999998807907104f, 0.40000000596046448f) * exp(- _S2 * 6.0f) * 0.80000001192092896f, float3(1.0f, 0.94999998807907104f, 0.80000001192092896f), (float3)smoothstep(0.079999998211860657f, 0.075000002980232239f, _S2));
    int i_0 = int(0);
    float3 col_0 = _S3;
    for(;;)
    {
        if(i_0 < 7L)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S4 = uv_0.x;
        float y_0 = 0.5f - fi_0 * 0.070000000298023224f + 0.014999999664723873f * sin(_S4 * (8.0f + fi_0 * 3.0f) + time_1 * (0.5f + fi_0 * 0.30000001192092896f)) + 0.0080000003799796104f * sin(_S4 * 23.0f - time_1 * (1.0f + fi_0 * 0.40000000596046448f));
        float3 _S5 = lerp(col_0, lerp(float3(0.55000001192092896f, 0.25f, 0.40000000596046448f), float3(0.05000000074505806f, 0.05000000074505806f, 0.15000000596046448f), (float3)(fi_0 / 6.0f)), (float3)smoothstep(y_0 + 0.0030000000260770321f, y_0 - 0.0030000000260770321f, _S1));
        i_0 = i_0 + 1L;
        col_0 = _S5;
    }
    return float4(col_0, 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S6 = pos_0.x;
    float _S7;
    if((u_0.flipY_0) > 0.5f)
    {
        _S7 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S7 = pos_0.y;
    }
    return shade_0(float2(_S6, _S7), u_0.resolution_0, u_0.time_0);
}

