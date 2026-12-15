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

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 tonemap_0(float3 c_0)
{
    float3 _S2 = max(c_0, (float3)0.0f);
    return _S2 / (1.0f + _S2);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 p_1 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    float3 _S3 = lerp(float3(0.019999999552965164f, 0.019999999552965164f, 0.05000000074505806f), float3(0.05000000074505806f, 0.029999999329447746f, 0.079999998211860657f), (float3)(p_1.y * 0.5f + 0.5f));
    int i_0 = int(0);
    float3 col_0 = _S3;
    for(;;)
    {
        if(i_0 < 700L)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float life_0 = 2.2000000476837158f + hash21_0(float2(fi_0, 1.0f)) * 0.80000001192092896f;
        float age_0 = modf1_0(time_1 + hash21_0(float2(fi_0, 2.0f)) * life_0, life_0);
        float a_0 = (hash21_0(float2(fi_0, 3.0f)) - 0.5f) * 1.2000000476837158f;
        float depth_0 = hash21_0(float2(fi_0, 5.0f));
        float2 _S4 = float2(0.0f, -0.89999997615814209f);
        float2 pos_0 = _S4 + float2(sin(a_0), cos(a_0) * 1.2999999523162842f) * (1.6000000238418579f + hash21_0(float2(fi_0, 4.0f))) * age_0 + _S4 * age_0 * age_0;
        pos_0[int(0)] = pos_0[int(0)] + (depth_0 - 0.5f) * 0.30000001192092896f * age_0;
        float2 d_0 = p_1 - pos_0;
        float size_0 = 0.0060000000521540642f + 0.0060000000521540642f * depth_0;
        float3 col_1 = col_0 + lerp(float3(1.0f, 0.89999997615814209f, 0.5f), float3(0.89999997615814209f, 0.25f, 0.10000000149011612f), (float3)(age_0 / life_0)) * (size_0 * 0.019999999552965164f / (dot(d_0, d_0) + size_0 * 0.012000000104308128f)) * ((1.0f - age_0 / life_0) * smoothstep(0.0f, 0.05000000074505806f, age_0)) * 0.89999997615814209f * (0.5f + depth_0);
        i_0 = i_0 + 1L;
        col_0 = col_1;
    }
    float2 _S5 = (p_1 - float2(0.0f, -0.92000001668930054f)) * float2(0.40000000596046448f, 1.0f);
    return float4(gammaOut_0(tonemap_0(col_0 + float3(0.40000000596046448f, 0.5f, 0.80000001192092896f) * 0.0020000000949949026f / (dot(_S5, _S5) + 0.0020000000949949026f))), 1.0f);
}

float4 fragMain(float4 pos_1 : SV_Position) : SV_TARGET
{
    float _S6 = pos_1.x;
    float _S7;
    if((u_0.flipY_0) > 0.5f)
    {
        _S7 = u_0.resolution_0.y - pos_1.y;
    }
    else
    {
        _S7 = pos_1.y;
    }
    return shade_0(float2(_S6, _S7), u_0.resolution_0, u_0.time_0);
}

