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
    float2 _S1 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    int i_0 = int(0);
    float h_0 = 0.0f;
    for(;;)
    {
        if(i_0 < 3L)
        {
        }
        else
        {
            break;
        }
        float a_0 = float(i_0) * 6.2831854820251465f / 3.0f + time_1 * 0.10000000149011612f;
        float d_0 = length(_S1 - 0.60000002384185791f * float2(cos(a_0), sin(a_0)));
        float h_1 = h_0 + sin(d_0 * 30.0f - time_1 * 4.0f) / (1.0f + d_0 * 4.0f);
        i_0 = i_0 + 1L;
        h_0 = h_1;
    }
    return float4(lerp(float3(0.019999999552965164f, 0.10000000149011612f, 0.20000000298023224f), float3(0.40000000596046448f, 0.85000002384185791f, 1.0f), (float3)saturate(h_0 * 0.5f + 0.5f)) + pow(saturate(h_0), 4.0f) * 0.5f, 1.0f);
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

