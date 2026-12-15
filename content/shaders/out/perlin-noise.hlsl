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

float2 grad2_0(float2 c_0)
{
    float a_0 = hash21_0(c_0) * 6.2831854820251465f;
    return float2(cos(a_0), sin(a_0));
}

float perlin2_0(float2 p_1)
{
    float2 i_0 = floor(p_1);
    float2 f_0 = frac(p_1);
    float2 u_1 = f_0 * f_0 * f_0 * (f_0 * (f_0 * 6.0f - 15.0f) + 10.0f);
    float2 _S2 = float2(1.0f, 0.0f);
    float2 _S3 = float2(0.0f, 1.0f);
    float2 _S4 = float2(1.0f, 1.0f);
    float _S5 = u_1.x;
    return lerp(lerp(dot(grad2_0(i_0), f_0), dot(grad2_0(i_0 + _S2), f_0 - _S2), _S5), lerp(dot(grad2_0(i_0 + _S3), f_0 - _S3), dot(grad2_0(i_0 + _S4), f_0 - _S4), _S5), u_1.y) * 0.70709997415542603f + 0.5f;
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float n_0 = perlin2_0((2.0f * fragCoord_0 - res_0) / res_0.y * 3.0f + float2(time_1 * 0.15000000596046448f, 0.0f));
    float _S6 = n_0 * 10.0f;
    float lw_0 = (fwidth((_S6)));
    return float4(gammaOut_0(lerp(float3(n_0, n_0, n_0), lerp(float3(0.079999998211860657f, 0.11999999731779099f, 0.30000001192092896f), float3(0.94999998807907104f, 0.75f, 0.34999999403953552f), (float3)smoothstep(0.25f, 0.75f, n_0)), (float3)0.64999997615814209f) * smoothstep(0.0f, lw_0 * 1.5f, abs(frac(_S6) - 0.5f) - 0.46000000834465027f + lw_0)), 1.0f);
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

