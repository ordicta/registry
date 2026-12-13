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
float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 palette_0(float t_0, float3 a_0, float3 b_0, float3 c_0, float3 d_0)
{
    return a_0 + b_0 * cos(6.2831854820251465f * (c_0 * t_0 + d_0));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float esc_0;
    float2 _S1 = float2(-0.74364387989044189f, 0.13182590901851654f) + (2.0f * fragCoord_0 - res_0) / res_0.y * exp(- modf1_0(time_1 * 0.25f, 9.0f)) * 1.2000000476837158f;
    float2 z_0 = float2(0.0f, 0.0f);
    int i_0 = int(0);
    float n_0 = 0.0f;
    for(;;)
    {
        if(i_0 < 200L)
        {
        }
        else
        {
            esc_0 = 0.0f;
            break;
        }
        float _S2 = z_0.x;
        float _S3 = z_0.y;
        float2 z_1 = float2(_S2 * _S2 - _S3 * _S3, 2.0f * _S2 * _S3) + _S1;
        if((dot(z_1, z_1)) > 256.0f)
        {
            z_0 = z_1;
            esc_0 = 1.0f;
            break;
        }
        float n_1 = n_0 + 1.0f;
        int _S4 = i_0 + 1L;
        z_0 = z_1;
        i_0 = _S4;
        n_0 = n_1;
    }
    float sn_0 = n_0 - log2(log2(dot(z_0, z_0))) + 4.0f;
    float3 col_0;
    if(esc_0 > 0.5f)
    {
        float3 _S5 = float3(0.5f, 0.5f, 0.5f);
        col_0 = palette_0(sn_0 * 0.019999999552965164f, _S5, _S5, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.10000000149011612f, 0.20000000298023224f));
    }
    else
    {
        col_0 = float3(0.0f, 0.0f, 0.0f);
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

