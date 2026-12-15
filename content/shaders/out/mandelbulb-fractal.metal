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

float bulbDE_0(float3 pos_0, float t_0, float thread* orbit_0)
{
    *orbit_0 = 1.0e+09f;
    float3 z_0 = pos_0;
    float dr_0 = 1.0f;
    float r_1 = 0.0f;
    int i_0 = int(0);
    for(;;)
    {
        if(i_0 < int(10))
        {
        }
        else
        {
            break;
        }
        float r_2 = length(z_0);
        if(r_2 > 2.0f)
        {
            r_1 = r_2;
            break;
        }
        *orbit_0 = min(*orbit_0, r_2);
        float theta_0 = acos(clamp(z_0.z / r_2, -1.0f, 1.0f)) * 8.0f;
        float phi_0 = atan2(z_0.y, z_0.x) * 8.0f + t_0 * 0.10000000149011612f;
        float _S1 = pow(r_2, 7.0f) * 8.0f * dr_0 + 1.0f;
        float _S2 = sin(theta_0);
        float3 _S3 = float3(pow(r_2, 8.0f))  * float3(_S2 * cos(phi_0), sin(phi_0) * _S2, cos(theta_0)) + pos_0;
        int _S4 = i_0 + int(1);
        z_0 = _S3;
        dr_0 = _S1;
        r_1 = r_2;
        i_0 = _S4;
    }
    return 0.5f * log(r_1) * r_1 / dr_0;
}

float3 palette_0(float t_1, float3 a_0, float3 b_0, float3 c_1, float3 d_0)
{
    return a_0 + b_0 * cos(float3(6.2831854820251465f)  * (c_1 * float3(t_1)  + d_0));
}

float3 gammaOut_0(float3 c_2)
{
    return pow(saturate(c_2), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float hit_0;
    float2 uv_1 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float a_1 = time_0 * 0.20000000298023224f;
    float3 ro_1 = float3(sin(a_1) * 2.5999999046325684f, 1.1000000238418579f, cos(a_1) * 2.5999999046325684f);
    float3 rd_0 = lookDir_0(ro_1, float3(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    float3 bg_0 = mix(float3(0.05000000074505806f, 0.039999999105930328f, 0.079999998211860657f), float3(0.0099999997764825821f, 0.0099999997764825821f, 0.019999999552965164f), float3((length(uv_1) * 0.5f)) );
    thread float orb_0;
    int i_1 = int(0);
    float d_1 = 0.0f;
    float steps_0 = 0.0f;
    for(;;)
    {
        if(i_1 < int(120))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        float h_0 = bulbDE_0(ro_1 + rd_0 * float3(d_1) , time_0, &orb_0);
        if(h_0 < (0.00050000002374872565f * d_1))
        {
            hit_0 = 1.0f;
            break;
        }
        float d_2 = d_1 + h_0 * 0.89999997615814209f;
        float steps_1 = steps_0 + 1.0f;
        if(d_2 > 6.0f)
        {
            hit_0 = 0.0f;
            steps_0 = steps_1;
            d_1 = d_2;
            break;
        }
        i_1 = i_1 + int(1);
        d_1 = d_2;
        steps_0 = steps_1;
    }
    if(hit_0 < 0.5f)
    {
        return float4(bg_0 + float3(0.10000000149011612f, 0.079999998211860657f, 0.15000000596046448f) * float3(steps_0)  / float3(120.0f) , 1.0f);
    }
    float3 p_0 = ro_1 + rd_0 * float3(d_1) ;
    float3 _S5 = float3(0.000699999975040555f, 0.0f, 0.0f);
    thread float o2_0;
    float _S6 = bulbDE_0(p_0 + _S5, time_0, &o2_0);
    float _S7 = bulbDE_0(p_0 - _S5, time_0, &o2_0);
    float _S8 = _S6 - _S7;
    float3 _S9 = float3(0.0f, 0.000699999975040555f, 0.0f);
    float _S10 = bulbDE_0(p_0 + _S9, time_0, &o2_0);
    float _S11 = bulbDE_0(p_0 - _S9, time_0, &o2_0);
    float _S12 = _S10 - _S11;
    float3 _S13 = float3(0.0f, 0.0f, 0.000699999975040555f);
    float _S14 = bulbDE_0(p_0 + _S13, time_0, &o2_0);
    float _S15 = bulbDE_0(p_0 - _S13, time_0, &o2_0);
    float3 n_0 = normalize(float3(_S8, _S12, _S14 - _S15));
    i_1 = int(1);
    float sca_0 = 1.0f;
    float ao_0 = 0.0f;
    for(;;)
    {
        if(i_1 <= int(5))
        {
        }
        else
        {
            break;
        }
        float hr_0 = 0.019999999552965164f * float(i_1);
        float dd_0 = bulbDE_0(p_0 + n_0 * float3(hr_0) , time_0, &o2_0);
        float ao_1 = ao_0 + (hr_0 - dd_0) * sca_0;
        float sca_1 = sca_0 * 0.69999998807907104f;
        i_1 = i_1 + int(1);
        sca_0 = sca_1;
        ao_0 = ao_1;
    }
    float ao_2 = saturate(1.0f - 2.5f * ao_0);
    float _S16 = bulbDE_0(p_0, time_0, &orb_0);
    float3 _S17 = float3(0.5f, 0.5f, 0.5f);
    float3 base_0 = palette_0(orb_0 * 0.89999997615814209f + 0.10000000149011612f, _S17, _S17, float3(1.0f, 1.0f, 1.0f), float3(0.0f, 0.10000000149011612f, 0.20000000298023224f));
    float3 l_0 = normalize(float3(0.60000002384185791f, 0.80000001192092896f, 0.40000000596046448f));
    float3 _S18 = float3(ao_2) ;
    return float4(gammaOut_0(base_0 * float3((0.10000000149011612f + 0.89999997615814209f * saturate(dot(n_0, l_0))))  * _S18 + float3((pow(saturate(dot(reflect(- l_0, n_0), - rd_0)), 32.0f) * 0.5f * ao_2))  + base_0 * float3(0.20000000298023224f)  * float3(saturate(n_0.y))  * _S18), 1.0f);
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

[[fragment]] pixelOutput_0 fragMain(float4 pos_1 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S19 = pos_1.x;
    float _S20;
    if((u_1->flipY_0) > 0.5f)
    {
        _S20 = (&kernelContext_0)->u_0->resolution_0.y - pos_1.y;
    }
    else
    {
        _S20 = pos_1.y;
    }
    pixelOutput_0 _S21 = { shade_0(float2(_S19, _S20), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S21;
}

