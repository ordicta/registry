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
float2 modf2_0(float2 x_0, float2 y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 p_0 = modf2_0(fragCoord_0 / res_0.y * 6.2831854820251465f, float2(6.2831854820251465f, 6.2831854820251465f)) - 250.0f;
    float2 i_0 = p_0;
    int n_0 = int(0);
    float c_0 = 1.0f;
    for(;;)
    {
        if(n_0 < 5L)
        {
        }
        else
        {
            break;
        }
        int _S1 = n_0 + 1L;
        float tt_0 = (time_1 * 0.5f + 23.0f) * (1.0f - 3.5f / float(_S1));
        float _S2 = i_0.x;
        float _S3 = i_0.y;
        float2 i_1 = p_0 + float2(cos(tt_0 - _S2) + sin(tt_0 + _S3), sin(tt_0 - _S3) + cos(tt_0 + _S2));
        float c_1 = c_0 + 1.0f / length(float2(p_0.x / (sin(i_1.x + tt_0) / 0.004999999888241291f), p_0.y / (cos(i_1.y + tt_0) / 0.004999999888241291f)));
        i_0 = i_1;
        n_0 = _S1;
        c_0 = c_1;
    }
    float v_0 = pow(abs(1.1699999570846558f - pow(c_0 / 5.0f, 1.3999999761581421f)), 8.0f);
    return float4(saturate(float3(0.0f, 0.34999999403953552f, 0.5f) + float3(v_0, v_0, v_0) * float3(0.80000001192092896f, 1.0f, 1.0f)), 1.0f);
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

