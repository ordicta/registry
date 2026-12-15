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

float2 worley2_0(float2 p_1, float t_0)
{
    float2 _S2 = floor(p_1);
    float2 _S3 = frac(p_1);
    float f1_0 = 8.0f;
    float f2_0 = 8.0f;
    int y_0 = -1L;
    for(;;)
    {
        if(y_0 <= 1L)
        {
        }
        else
        {
            break;
        }
        float f1_1 = f1_0;
        float f2_1 = f2_0;
        int x_0 = -1L;
        for(;;)
        {
            if(x_0 <= 1L)
            {
            }
            else
            {
                break;
            }
            float2 g_0 = float2(float(x_0), float(y_0));
            float d_0 = length(g_0 + (0.5f + 0.40000000596046448f * sin(t_0 * 0.60000002384185791f + 6.2831854820251465f * hash22_0(_S2 + g_0))) - _S3);
            if(d_0 < f1_1)
            {
                float _S4 = f1_1;
                f1_1 = d_0;
                f2_1 = _S4;
            }
            else
            {
                float f2_2;
                if(d_0 < f2_1)
                {
                    f2_2 = d_0;
                }
                else
                {
                    f2_2 = f2_1;
                }
                f2_1 = f2_2;
            }
            x_0 = x_0 + 1L;
        }
        int _S5 = y_0 + 1L;
        f1_0 = f1_1;
        f2_0 = f2_1;
        y_0 = _S5;
    }
    return float2(f1_0, f2_0);
}

float3 gammaOut_0(float3 c_0)
{
    return pow(saturate(c_0), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 w_0 = worley2_0((2.0f * fragCoord_0 - res_0) / res_0.y * 4.0f + float2(time_1 * 0.10000000149011612f, 0.0f), time_1);
    float _S6 = fragCoord_0.x;
    float _S7 = res_0.x * 0.5f;
    float3 col_0;
    if(_S6 < _S7)
    {
        col_0 = lerp(float3(0.94999998807907104f, 0.85000002384185791f, 0.60000002384185791f), float3(0.25f, 0.11999999731779099f, 0.30000001192092896f), (float3)smoothstep(0.0f, 0.89999997615814209f, w_0.x));
    }
    else
    {
        float e_0 = w_0.y - w_0.x;
        col_0 = lerp(float3(0.05000000074505806f, 0.079999998211860657f, 0.11999999731779099f), float3(0.30000001192092896f, 0.80000001192092896f, 0.85000002384185791f), (float3)smoothstep(0.0f, 0.5f, e_0)) + float3(1.0f, 0.89999997615814209f, 0.60000002384185791f) * smoothstep(0.079999998211860657f, 0.0f, e_0) * 0.60000002384185791f;
    }
    if((abs(_S6 - _S7)) < 1.5f)
    {
        col_0 = float3(1.0f, 1.0f, 1.0f);
    }
    return float4(gammaOut_0(col_0), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S8 = pos_0.x;
    float _S9;
    if((u_0.flipY_0) > 0.5f)
    {
        _S9 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    return shade_0(float2(_S8, _S9), u_0.resolution_0, u_0.time_0);
}

