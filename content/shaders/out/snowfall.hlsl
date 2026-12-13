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

float2 hash22_0(float2 p_1)
{
    float _S2 = p_1.x;
    float3 q_2 = frac(float3(_S2, p_1.y, _S2) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688f);
    return frac((q_3.xx + q_3.yz) * q_3.zy);
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float _S3 = res_0.y;
    float2 _S4 = fragCoord_0 / _S3;
    float3 _S5 = lerp(float3(0.019999999552965164f, 0.029999999329447746f, 0.079999998211860657f), float3(0.11999999731779099f, 0.15000000596046448f, 0.25f), (float3)(fragCoord_0.y / _S3));
    int l_0 = int(0);
    float3 col_0 = _S5;
    for(;;)
    {
        if(l_0 < 6L)
        {
        }
        else
        {
            break;
        }
        float fl_0 = float(l_0);
        float _S6 = fl_0 * 0.11999999731779099f;
        float2 p_2 = _S4 * (4.0f + fl_0 * 3.0f) + float2(sin(time_1 * 0.30000001192092896f + fl_0) * 0.5f, time_1 * (1.2000000476837158f - _S6));
        float2 ip_0 = floor(p_2);
        float size_0 = 0.059999998658895493f + 0.059999998658895493f * (1.0f - fl_0 / 6.0f);
        float3 col_1 = col_0 + step(0.60000002384185791f, hash21_0(ip_0 + fl_0 * 13.0f)) * smoothstep(size_0, size_0 * 0.30000001192092896f, length(frac(p_2) - 0.5f - (hash22_0(ip_0 + fl_0 * 7.0f) - 0.5f) * 0.60000002384185791f)) * (1.0f - _S6);
        l_0 = l_0 + 1L;
        col_0 = col_1;
    }
    return float4(col_0, 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S7 = pos_0.x;
    float _S8;
    if((u_0.flipY_0) > 0.5f)
    {
        _S8 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    return shade_0(float2(_S7, _S8), u_0.resolution_0, u_0.time_0);
}

