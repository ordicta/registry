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

float sdBox3_0(float3 p_1, float3 b_0)
{
    float3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, float3(0.0f) )) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f);
}

float sdRoundBox_0(float3 p_2, float3 b_1, float r_1)
{
    float3 q_1 = abs(p_2) - b_1;
    return length(max(q_1, float3(0.0f) )) + min(max(q_1.x, max(q_1.y, q_1.z)), 0.0f) - r_1;
}

float smin_0(float a_1, float b_2, float k_0)
{
    float h_0 = saturate(0.5f + 0.5f * (b_2 - a_1) / k_0);
    return mix(b_2, a_1, h_0) - k_0 * h_0 * (1.0f - h_0);
}

float csgScene_0(float3 p_3, float t_0, float thread* id_0)
{
    float d_0 = p_3.y + 1.0f;
    *id_0 = 0.0f;
    float3 _S3 = p_3 - float3(-1.3999999761581421f, 0.0f, 0.0f);
    thread float3 a_2 = _S3;
    a_2.xz = rot_0(_S3.xz, t_0 * 0.5f);
    float _S4 = max(length(a_2) - 0.80000001192092896f, - sdBox3_0(a_2, float3(0.55000001192092896f, 0.55000001192092896f, 0.55000001192092896f)));
    float d_1;
    if(_S4 < d_0)
    {
        *id_0 = 1.0f;
        d_1 = _S4;
    }
    else
    {
        d_1 = d_0;
    }
    float3 _S5 = p_3 - float3(0.10000000149011612f, -0.10000000149011612f, 0.0f);
    thread float3 b_3 = _S5;
    b_3.xz = rot_0(_S5.xz, - t_0 * 0.40000000596046448f);
    float uni_0 = smin_0(sdRoundBox_0(b_3, float3(0.44999998807907104f, 0.44999998807907104f, 0.44999998807907104f), 0.079999998211860657f), length(b_3 - float3(0.44999998807907104f, 0.44999998807907104f, 0.0f)) - 0.44999998807907104f, 0.30000001192092896f);
    if(uni_0 < d_1)
    {
        *id_0 = 2.0f;
        d_1 = uni_0;
    }
    float3 _S6 = p_3 - float3(1.5f, 0.0f, 0.0f);
    thread float3 c_2 = _S6;
    c_2.xy = rot_0(_S6.xy, t_0 * 0.30000001192092896f);
    float _S7 = max(length(c_2) - 0.80000001192092896f, sdBox3_0(c_2, float3(0.60000002384185791f, 0.60000002384185791f, 0.60000002384185791f)));
    if(_S7 < d_1)
    {
        *id_0 = 3.0f;
        d_1 = _S7;
    }
    return d_1;
}

float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float3 gammaOut_0(float3 c_3)
{
    return pow(saturate(c_3), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_1 = float3(sin(time_0 * 0.20000000298023224f), 1.6000000238418579f, 5.0f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, -0.10000000149011612f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    float3 bg_0 = mix(float3(0.15999999642372131f, 0.17000000178813934f, 0.2199999988079071f), float3(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), float3((uv_1.y * 0.5f + 0.5f)) );
    thread float id_1;
    int i_0 = int(0);
    float d_2 = 0.0f;
    for(;;)
    {
        if(i_0 < int(100))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_1 = csgScene_0(ro_1 + rd_0 * float3(d_2) , time_0, &id_1);
        if(h_1 < 0.0010000000474974513f)
        {
            hit_0 = 1.0f;
            break;
        }
        float d_3 = d_2 + h_1;
        if(d_3 > 16.0f)
        {
            hit_0 = 0.0f;
            d_2 = d_3;
            break;
        }
        i_0 = i_0 + int(1);
        d_2 = d_3;
    }
    if(hit_0 < 0.5f)
    {
        return float4(bg_0, 1.0f);
    }
    float3 _S8 = ro_1 + rd_0 * float3(d_2) ;
    float _S9 = csgScene_0(_S8, time_0, &id_1);
    float3 _S10 = float3(0.001500000013038516f, 0.0f, 0.0f);
    thread float dummy_0;
    float _S11 = csgScene_0(_S8 + _S10, time_0, &dummy_0);
    float _S12 = csgScene_0(_S8 - _S10, time_0, &dummy_0);
    float _S13 = _S11 - _S12;
    float3 _S14 = float3(0.0f, 0.001500000013038516f, 0.0f);
    float _S15 = csgScene_0(_S8 + _S14, time_0, &dummy_0);
    float _S16 = csgScene_0(_S8 - _S14, time_0, &dummy_0);
    float _S17 = _S15 - _S16;
    float3 _S18 = float3(0.0f, 0.0f, 0.001500000013038516f);
    float _S19 = csgScene_0(_S8 + _S18, time_0, &dummy_0);
    float _S20 = csgScene_0(_S8 - _S18, time_0, &dummy_0);
    float3 n_0 = normalize(float3(_S13, _S17, _S19 - _S20));
    float3 l_0 = normalize(float3(0.5f, 0.80000001192092896f, 0.60000002384185791f));
    float3 alb_0;
    if(id_1 < 0.5f)
    {
        alb_0 = mix(float3(0.30000001192092896f, 0.30000001192092896f, 0.33000001311302185f), float3(0.40000000596046448f, 0.40000000596046448f, 0.43000000715255737f), float3(modf1_0(floor(_S8.x * 2.0f) + floor(_S8.z * 2.0f), 2.0f)) );
    }
    else
    {
        if(id_1 < 1.5f)
        {
            alb_0 = float3(0.89999997615814209f, 0.34999999403953552f, 0.25f);
        }
        else
        {
            if(id_1 < 2.5f)
            {
                alb_0 = float3(0.30000001192092896f, 0.75f, 0.44999998807907104f);
            }
            else
            {
                alb_0 = float3(0.34999999403953552f, 0.5f, 0.89999997615814209f);
            }
        }
    }
    float diff_0 = saturate(dot(n_0, l_0));
    float sh_0 = 1.0f;
    i_0 = int(0);
    float hh_0 = 0.029999999329447746f;
    for(;;)
    {
        if(i_0 < int(32))
        {
        }
        else
        {
            break;
        }
        float dd_0 = csgScene_0(_S8 + n_0 * float3(0.0099999997764825821f)  + l_0 * float3(hh_0) , time_0, &dummy_0);
        float _S21 = min(sh_0, 10.0f * dd_0 / hh_0);
        float hh_1 = hh_0 + clamp(dd_0, 0.019999999552965164f, 0.30000001192092896f);
        bool _S22;
        if(_S21 < 0.0099999997764825821f)
        {
            _S22 = true;
        }
        else
        {
            _S22 = hh_1 > 6.0f;
        }
        if(_S22)
        {
            sh_0 = _S21;
            break;
        }
        int _S23 = i_0 + int(1);
        sh_0 = _S21;
        i_0 = _S23;
        hh_0 = hh_1;
    }
    float spec_0 = pow(saturate(dot(reflect(- l_0, n_0), - rd_0)), 48.0f);
    float _S24 = csgScene_0(_S8 + n_0 * float3(0.15000000596046448f) , time_0, &dummy_0);
    float _S25 = saturate(sh_0);
    return float4(gammaOut_0(mix(alb_0 * float3((0.15000000596046448f + 0.85000002384185791f * diff_0 * _S25))  * float3((saturate(_S24 / 0.15000000596046448f) * 0.5f + 0.5f))  + float3((spec_0 * _S25 * 0.40000000596046448f)) , bg_0, float3((1.0f - exp(-0.0099999997764825821f * d_2 * d_2))) )), 1.0f);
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
    float _S26 = pos_0.x;
    float _S27;
    if((u_1->flipY_0) > 0.5f)
    {
        _S27 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S27 = pos_0.y;
    }
    pixelOutput_0 _S28 = { shade_0(float2(_S26, _S27), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S28;
}

