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

float2 modf2_0(float2 x_0, float2 y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float2 hexCell_0(float2 p_1, out float2 id_0)
{
    float2 s_0 = float2(1.0f, 1.7320507764816284f);
    float2 _S2 = s_0 * 0.5f;
    float2 a_0 = modf2_0(p_1, s_0) - _S2;
    float2 b_0 = modf2_0(p_1 - _S2, s_0) - _S2;
    float2 gv_0;
    if((dot(a_0, a_0)) < (dot(b_0, b_0)))
    {
        gv_0 = a_0;
    }
    else
    {
        gv_0 = b_0;
    }
    id_0 = p_1 - gv_0;
    return gv_0;
}

float hexDist_0(float2 p_2)
{
    float2 _S3 = abs(p_2);
    return max(dot(_S3, normalize(float2(1.0f, 1.7320507764816284f))), _S3.x);
}

float modf1_0(float x_1, float y_1)
{
    return x_1 - y_1 * floor(x_1 / y_1);
}

float3 tonemap_0(float3 c_0)
{
    float3 _S4 = max(c_0, (float3)0.0f);
    return _S4 / (1.0f + _S4);
}

float3 gammaOut_0(float3 c_1)
{
    return pow(saturate(c_1), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_1)
{
    float2 uv_0 = (2.0f * fragCoord_0 - res_0) / res_0.y;
    float3 ro_0 = float3(0.0f, 0.0f, 3.4000000953674316f);
    float3 rd_0 = normalize(float3(uv_0, -1.7999999523162842f));
    float3 _S5 = float3(0.0099999997764825821f, 0.014999999664723873f, 0.029999999329447746f) + 0.029999999329447746f * hash21_0(floor(fragCoord_0 / 2.0f)) * step(0.98500001430511475f, hash21_0(floor(uv_0 * 40.0f)));
    float b_1 = dot(ro_0, rd_0);
    float _S6 = dot(ro_0, ro_0);
    float _S7 = b_1 * b_1;
    float h_0 = _S7 - (_S6 - 1.0f);
    float3 col_0;
    if((_S7 - _S6 + 0.090000003576278687f) > 0.0f)
    {
        col_0 = float3(0.89999997615814209f, 0.60000002384185791f, 0.20000000298023224f) * (0.60000002384185791f + 0.40000000596046448f * sin(time_1 * 5.0f));
    }
    else
    {
        col_0 = _S5;
    }
    if(h_0 > 0.0f)
    {
        float3 p_3 = ro_0 + rd_0 * (- b_1 - sqrt(h_0));
        float fres_0 = pow(1.0f - saturate(dot(p_3, - rd_0)), 2.5f);
        float2 id_1;
        float edge_0 = smoothstep(0.41999998688697815f, 0.5f, hexDist_0(hexCell_0(float2(atan2(p_3.z, p_3.x) + time_1 * 0.10000000149011612f, asin(clamp(p_3.y, -1.0f, 1.0f))) * 4.0f, id_1)));
        int i_0 = int(0);
        float energy_0 = 0.0f;
        for(;;)
        {
            if(i_0 < 3L)
            {
            }
            else
            {
                break;
            }
            float fi_0 = float(i_0);
            float _S8 = time_1 + fi_0 * 0.80000001192092896f;
            float tt_0 = modf1_0(_S8, 2.4000000953674316f);
            float ang_0 = acos(clamp(dot(p_3, normalize(float3(sin(fi_0 * 2.0999999046325684f + floor(_S8 / 2.4000000953674316f) * 1.7000000476837158f), cos(fi_0 * 1.2999999523162842f + floor(_S8 / 2.4000000953674316f)), 1.0f))), -1.0f, 1.0f));
            float energy_1 = energy_0 + (smoothstep(0.25f, 0.0f, abs(ang_0 - tt_0 * 0.89999997615814209f)) * (1.0f - tt_0 / 2.4000000953674316f) + smoothstep(0.30000001192092896f, 0.0f, ang_0) * (1.0f - tt_0 / 2.4000000953674316f) * 0.5f);
            i_0 = i_0 + 1L;
            energy_0 = energy_1;
        }
        float3 shield_0 = float3(0.15000000596046448f, 0.5f, 1.0f);
        col_0 = col_0 + shield_0 * (fres_0 * 0.89999997615814209f + edge_0 * (0.11999999731779099f + 0.25f * fres_0)) + lerp(shield_0, float3(0.60000002384185791f, 0.89999997615814209f, 1.0f), (float3)0.5f) * energy_0 * (0.40000000596046448f + edge_0 * 1.2000000476837158f) + float3(0.05000000074505806f, 0.10000000149011612f, 0.20000000298023224f) * 0.30000001192092896f;
    }
    else
    {
    }
    return float4(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

float4 fragMain(float4 pos_0 : SV_Position) : SV_TARGET
{
    float _S9 = pos_0.x;
    float _S10;
    if((u_0.flipY_0) > 0.5f)
    {
        _S10 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    return shade_0(float2(_S9, _S10), u_0.resolution_0, u_0.time_0);
}

