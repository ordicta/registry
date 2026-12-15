#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float hash21_0(float2 p_0)
{
    float _S1 = p_0.x;
    float3 q_0 = fract(float3(_S1, p_0.y, _S1) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float3 camRay_0(float2 uv_0, float fov_0)
{
    return normalize(float3(uv_0, fov_0));
}

float3 lookDir_0(float3 ro_0, float3 ta_0, float3 c_0)
{
    float3 f_0 = normalize(ta_0 - ro_0);
    float3 r_0 = normalize(cross(float3(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * float3(c_0.x)  + cross(f_0, r_0) * float3(c_0.y)  + f_0 * float3(c_0.z) );
}

float2 rot_0(float2 p_1, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S2 = p_1.x;
    float _S3 = p_1.y;
    return float2(c_1 * _S2 - s_0 * _S3, s_0 * _S2 + c_1 * _S3);
}

float sdBox3_0(float3 p_2, float3 b_0)
{
    float3 q_2 = abs(p_2) - b_0;
    return length(max(q_2, float3(0.0f) )) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

float holoSdf_0(float3 p_3, float t_0)
{
    float body_0 = length((p_3 - float3(0.0f, -0.10000000149011612f, 0.0f)) * float3(1.0f, 0.75f, 1.0f)) - 0.55000001192092896f;
    float3 _S4 = p_3 - float3(0.0f, 0.75f, 0.0f);
    thread float3 hd_0 = _S4;
    hd_0.xz = rot_0(_S4.xz, sin(t_0 * 0.69999998807907104f) * 0.5f);
    float head_0 = sdBox3_0(hd_0, float3(0.2800000011920929f, 0.2199999988079071f, 0.25f)) - 0.059999998658895493f;
    float _S5 = 0.10000000149011612f * sin(t_0 * 2.0f);
    float3 _S6 = p_3 - float3(-0.69999998807907104f, _S5, 0.0f);
    thread float3 armL_0 = _S6;
    armL_0.xy = rot_0(_S6.xy, 0.30000001192092896f);
    float3 _S7 = p_3 - float3(0.69999998807907104f, 0.0f - _S5, 0.0f);
    thread float3 armR_0 = _S7;
    armR_0.xy = rot_0(_S7.xy, -0.30000001192092896f);
    float3 _S8 = float3(0.10000000149011612f, 0.34999999403953552f, 0.10000000149011612f);
    return min(min(body_0, head_0), min(min(sdBox3_0(armL_0, _S8), sdBox3_0(armR_0, _S8)) - 0.05000000074505806f, length(float3(p_3.x, (p_3.y + 1.0f) * 3.0f, p_3.z)) - 0.80000001192092896f));
}

float3 tonemap_0(float3 c_2)
{
    float3 _S9 = max(c_2, float3(0.0f) );
    return _S9 / (float3(1.0f)  + _S9);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    thread float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float _S10 = floor(time_0 * 12.0f);
    uv_1.x = uv_1.x + step(0.97000002861022949f, hash21_0(float2(floor(fragCoord_0.y / 6.0f), _S10))) * (hash21_0(float2(_S10, 3.0f)) - 0.5f) * 0.079999998211860657f;
    float3 ro_1 = float3(0.0f, 0.30000001192092896f, 3.5999999046325684f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    float3 col_0 = float3(0.0099999997764825821f, 0.019999999552965164f, 0.039999999105930328f);
    int i_0 = int(0);
    float d_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(80))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_0 = holoSdf_0(ro_1 + rd_0 * float3(d_0) , time_0);
        if(h_0 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_1 = d_0 + h_0;
        if(d_1 > 8.0f)
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + int(1);
        d_0 = d_1;
    }
    float3 holo_0 = float3(0.20000000298023224f, 0.85000002384185791f, 1.0f);
    float3 col_1;
    if(hit_0 > 0.5f)
    {
        float3 p_4 = ro_1 + rd_0 * float3(d_0) ;
        float3 _S11 = float3(0.0020000000949949026f, 0.0f, 0.0f);
        float3 _S12 = float3(0.0f, 0.0020000000949949026f, 0.0f);
        float3 _S13 = float3(0.0f, 0.0f, 0.0020000000949949026f);
        float _S14 = p_4.y;
        col_1 = col_0 + holo_0 * float3((0.15000000596046448f + 0.85000002384185791f * pow(1.0f - saturate(dot(normalize(float3(holoSdf_0(p_4 + _S11, time_0) - holoSdf_0(p_4 - _S11, time_0), holoSdf_0(p_4 + _S12, time_0) - holoSdf_0(p_4 - _S12, time_0), holoSdf_0(p_4 + _S13, time_0) - holoSdf_0(p_4 - _S13, time_0))), - rd_0)), 1.7999999523162842f)))  * float3((0.60000002384185791f + 0.40000000596046448f * sin(_S14 * 90.0f - time_0 * 6.0f)))  * float3((0.89999997615814209f + 0.10000000149011612f * sin(time_0 * 40.0f) * hash21_0(float2(floor(time_0 * 20.0f), 1.0f))))  * float3((1.0f + smoothstep(0.079999998211860657f, 0.0f, abs(fract(_S14 * 0.40000000596046448f - time_0 * 0.30000001192092896f) - 0.5f)) * 0.80000001192092896f))  + holo_0 * float3(0.079999998211860657f) ;
    }
    else
    {
        col_1 = col_0;
    }
    return float4(gammaOut_0(tonemap_0(col_1 + holo_0 * float3((exp(- abs(uv_1.y + 0.94999998807907104f) * 12.0f) * smoothstep(1.2000000476837158f, 0.20000000298023224f, abs(uv_1.x))))  * float3(0.34999999403953552f) )), 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S15 = pos_0.x;
    float _S16;
    if((u_1->flipY_0) > 0.5f)
    {
        _S16 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S16 = pos_0.y;
    }
    pixelOutput_0 _S17 = { shade_0(float2(_S15, _S16), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S17;
}

