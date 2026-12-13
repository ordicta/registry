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
float2 hash22_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = frac(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    float3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688f);
    return frac((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(float2 p_1)
{
    float _S2 = p_1.x;
    float3 q_2 = frac(float3(_S2, p_1.y, _S2) * 0.1031000018119812f);
    float3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688f);
    return frac((q_3.x + q_3.y) * q_3.z);
}

float3 tonemap_0(float3 c_0)
{
    float3 _S3 = max(c_0, (float3)0.0f);
    return _S3 / (1.0f + _S3);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 _S4 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    float3 _S5 = float3(0.0f, 0.0f, 0.0f);
    int i_0 = int(0);
    float3 col_0 = _S5;
    for(;;)
    {
        if(i_0 < 6L)
        {
        }
        else
        {
            break;
        }
        float _S6 = float(i_0);
        float depth_0 = frac(_S6 / 6.0f - time_1 * 0.11999999731779099f);
        float2 p_2 = _S4 * lerp(16.0f, 0.60000002384185791f, depth_0) + _S6 * 37.0f;
        float2 ip_0 = floor(p_2);
        float3 col_1 = col_0 + 0.019999999552965164f / (length(frac(p_2) - 0.5f - (hash22_0(ip_0) - 0.5f) * 0.69999998807907104f) + 0.019999999552965164f) * step(0.69999998807907104f, hash21_0(ip_0 + 3.0f)) * (depth_0 * smoothstep(1.0f, 0.89999997615814209f, depth_0)) * lerp(float3(0.60000002384185791f, 0.69999998807907104f, 1.0f), float3(1.0f, 0.85000002384185791f, 0.69999998807907104f), (float3)hash21_0(ip_0));
        i_0 = i_0 + 1L;
        col_0 = col_1;
    }
    return float4(gammaOut_0(tonemap_0(col_0)), 1.0f);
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

