#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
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

float2 rot_0(float2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return float2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float sdTorus3_0(float3 p_1, float2 t_0)
{
    return length(float2(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

float waxSdf_0(float3 p_2, float t_1)
{
    thread float3 _S3 = p_2;
    _S3.xz = rot_0(p_2.xz, t_1 * 0.30000001192092896f);
    _S3.xy = rot_0(_S3.xy, 0.60000002384185791f + 0.20000000298023224f * sin(t_1 * 0.40000000596046448f));
    return min(sdTorus3_0(_S3, float2(0.94999998807907104f, 0.36000001430511475f)), length(_S3) - 0.41999998688697815f);
}

float thickness_0(float3 p_3, float3 l_0, float t_2)
{
    int i_0 = int(0);
    float h_0 = 0.029999999329447746f;
    float th_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(8))
        {
        }
        else
        {
            break;
        }
        float th_1 = th_0 + max(- waxSdf_0(p_3 + l_0 * float3(h_0) , t_2), 0.0f);
        float h_1 = h_0 + (0.059999998658895493f + float(i_0) * 0.019999999552965164f);
        i_0 = i_0 + int(1);
        h_0 = h_1;
        th_0 = th_1;
    }
    return th_0;
}

float3 tonemap_0(float3 c_2)
{
    float3 _S4 = max(c_2, float3(0.0f) );
    return _S4 / (float3(1.0f)  + _S4);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_1 = float3(0.0f, 1.2000000476837158f, 3.4000000953674316f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.8999999761581421f));
    float3 bg_0 = mix(float3(0.10000000149011612f, 0.070000000298023224f, 0.079999998211860657f), float3(0.029999999329447746f, 0.029999999329447746f, 0.05000000074505806f), float3((uv_1.y * 0.5f + 0.5f)) );
    int i_1 = int(0);
    float d_0 = 0.0f;
    for(;;)
    {
        if(i_1 < int(90))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_2 = waxSdf_0(ro_1 + rd_0 * float3(d_0) , time_0);
        if(h_2 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_1 = d_0 + h_2;
        if(d_1 > 10.0f)
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_1 = i_1 + int(1);
        d_0 = d_1;
    }
    if(hit_0 < 0.5f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 p_4 = ro_1 + rd_0 * float3(d_0) ;
    float3 _S5 = float3(0.0020000000949949026f, 0.0f, 0.0f);
    float3 _S6 = float3(0.0f, 0.0020000000949949026f, 0.0f);
    float3 _S7 = float3(0.0f, 0.0f, 0.0020000000949949026f);
    float3 n_0 = normalize(float3(waxSdf_0(p_4 + _S5, time_0) - waxSdf_0(p_4 - _S5, time_0), waxSdf_0(p_4 + _S6, time_0) - waxSdf_0(p_4 - _S6, time_0), waxSdf_0(p_4 + _S7, time_0) - waxSdf_0(p_4 - _S7, time_0)));
    float3 l_1 = normalize(float3(0.80000001192092896f * cos(time_0 * 0.5f), 0.34999999403953552f, -0.89999997615814209f));
    float _S8 = dot(n_0, l_1);
    float _S9 = - thickness_0(p_4 - n_0 * float3(0.0099999997764825821f) , l_1, time_0);
    float3 _S10 = - rd_0;
    float3 _S11 = - l_1;
    float3 wax_0 = float3(0.94999998807907104f, 0.75f, 0.55000001192092896f);
    return float4(gammaOut_0(tonemap_0(wax_0 * float3(saturate((_S8 + 0.5f) / 2.25f))  * float3(1.0f, 0.94999998807907104f, 0.89999997615814209f) * float3(0.89999997615814209f)  + float3(1.0f, 0.41999998688697815f, 0.2199999988079071f) * float3((exp(_S9 * 2.2000000476837158f) * pow(saturate(dot(_S10, _S11) * 0.5f + 0.5f), 2.0f) * 1.3999999761581421f + exp(_S9 * 1.2000000476837158f) * saturate(- _S8 * 0.5f + 0.5f) * 0.80000001192092896f))  + wax_0 * float3(0.079999998211860657f)  + float3((pow(saturate(dot(reflect(_S11, n_0), _S10)), 60.0f) * saturate(_S8 * 4.0f) * 0.5f)) )), 1.0f);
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
    float _S12 = pos_0.x;
    float _S13;
    if((u_1->flipY_0) > 0.5f)
    {
        _S13 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S13 = pos_0.y;
    }
    pixelOutput_0 _S14 = { shade_0(float2(_S12, _S13), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S14;
}

