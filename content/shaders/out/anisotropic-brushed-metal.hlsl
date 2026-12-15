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
float3 camRay_0(float2 uv_0, float fov_0)
{
    return normalize(float3(uv_0, fov_0));
}

float3 lookDir_0(float3 ro_0, float3 ta_0, float3 c_0)
{
    float3 f_0 = normalize(ta_0 - ro_0);
    float3 r_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * c_0.x + cross(f_0, r_0) * c_0.y + f_0 * c_0.z);
}

float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = frac(float3(_S1, p_0.y, _S1) * 0.1031000018119812f);
    float3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688f);
    return frac((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_1)
{
    float2 i_0 = floor(p_1);
    float2 f_1 = frac(p_1);
    float2 u_1 = f_1 * f_1 * (3.0f - 2.0f * f_1);
    float _S2 = u_1.x;
    return lerp(lerp(hash21_0(i_0), hash21_0(i_0 + float2(1.0f, 0.0f)), _S2), lerp(hash21_0(i_0 + float2(0.0f, 1.0f)), hash21_0(i_0 + float2(1.0f, 1.0f)), _S2), u_1.y);
}

float3 tonemap_0(float3 c_1)
{
    float3 _S3 = max(c_1, (float3)0.0f);
    return _S3 / (1.0f + _S3);
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float3 ro_1 = float3(0.0f, 2.5999999046325684f, 3.2000000476837158f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0((2.0f * fragCoord_0 - res_0) / res_0.y, 1.8999999761581421f));
    float3 bg_0 = float3(0.039999999105930328f, 0.045000001788139343f, 0.059999998658895493f);
    float _S4 = rd_0.y;
    if(_S4 > -0.0099999997764825821f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 p_2 = ro_1 + rd_0 * (-2.5999999046325684f / _S4);
    float r_1 = length(p_2.xz);
    if(r_1 > 1.6000000238418579f)
    {
        return float4(bg_0 + float3(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f) * (1.0f - saturate(r_1 / 5.0f)), 1.0f);
    }
    float3 n_0 = float3(0.0f, 1.0f, 0.0f);
    float ang_0 = atan2(p_2.z, p_2.x) + time_1 * 0.25f;
    float _S5 = sin(ang_0);
    float _S6 = cos(ang_0);
    float grain_0 = vnoise_0(float2(ang_0 * 60.0f, r_1 * 3.0f)) * 0.5f + vnoise_0(float2(ang_0 * 140.0f, r_1 * 2.0f)) * 0.5f;
    float _S7 = time_1 * 0.40000000596046448f;
    float3 l_0 = normalize(float3(sin(_S7) * 0.80000001192092896f, 0.89999997615814209f, cos(_S7) * 0.80000001192092896f));
    float tdoth_0 = dot(normalize(float3(- _S5, 0.0f, _S6) + n_0 * 0.0f + float3(_S6, 0.0f, _S5) * (grain_0 - 0.5f) * 0.079999998211860657f), normalize(l_0 + - rd_0));
    float sinTH_0 = sqrt(max(1.0f - tdoth_0 * tdoth_0, 0.0f));
    float edge_0 = 1.0f - smoothstep(1.5f, 1.6000000238418579f, r_1);
    return float4(gammaOut_0(tonemap_0(lerp(bg_0, (float3(0.56000000238418579f, 0.56999999284744263f, 0.60000002384185791f) * (0.11999999731779099f + 0.44999998807907104f * saturate(dot(n_0, l_0))) + float3(1.0f, 0.98000001907348633f, 0.94999998807907104f) * (pow(sinTH_0, 90.0f) * (0.60000002384185791f + 0.80000001192092896f * grain_0) * 1.2999999523162842f + pow(sinTH_0, 12.0f) * 0.15000000596046448f) * edge_0) * (0.85000002384185791f + 0.15000000596046448f * smoothstep(0.0f, 0.30000001192092896f, r_1)), (float3)edge_0) * 1.2999999523162842f)), 1.0f);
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

