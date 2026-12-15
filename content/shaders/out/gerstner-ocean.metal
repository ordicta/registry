#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float3 gammaOut_0(float3 c_0)
{
    return pow(saturate(c_0), float3(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

float3 gerstner_0(float2 p_0, float t_0, float3 thread* n_0, float thread* foam_0)
{
    float3 _S1 = float3(p_0.x, 0.0f, p_0.y);
    float3 _S2 = float3(1.0f, 0.0f, 0.0f);
    float3 _S3 = float3(0.0f, 0.0f, 1.0f);
    int i_0 = int(0);
    float3 pos_0 = _S1;
    float3 tang_0 = _S2;
    float3 bin_0 = _S3;
    float jac_0 = 0.0f;
    for(;;)
    {
        if(i_0 < int(4))
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S4 = fi_0 * 0.69999998807907104f;
        float _S5 = _S4 + 0.30000001192092896f;
        float2 dir_0 = normalize(float2(cos(_S5), sin(_S5)));
        float k_0 = 6.2831854820251465f / (6.0f / (1.0f + fi_0 * 0.80000001192092896f));
        float amp_0 = 0.31999999284744263f / (1.0f + _S4);
        float ph_0 = k_0 * dot(dir_0, p_0) - sqrt(9.8000001907348633f * k_0) * t_0 * 0.80000001192092896f;
        float c_1 = cos(ph_0);
        float s_0 = sin(ph_0);
        float _S6 = dir_0.x;
        float _S7 = dir_0.y;
        float3 pos_1 = pos_0 + float3(_S6 * 0.69999998807907104f * amp_0 * c_1, amp_0 * s_0, _S7 * 0.69999998807907104f * amp_0 * c_1);
        float _S8 = - _S6;
        float _S9 = _S8 * _S7 * 0.69999998807907104f * k_0 * amp_0 * s_0;
        float3 tang_1 = tang_0 + float3(_S8 * _S6 * 0.69999998807907104f * k_0 * amp_0 * s_0, _S6 * k_0 * amp_0 * c_1, _S9);
        float3 bin_1 = bin_0 + float3(_S9, _S7 * k_0 * amp_0 * c_1, - _S7 * _S7 * 0.69999998807907104f * k_0 * amp_0 * s_0);
        float jac_1 = jac_0 + 0.69999998807907104f * k_0 * amp_0 * s_0;
        i_0 = i_0 + int(1);
        pos_0 = pos_1;
        tang_0 = tang_1;
        bin_0 = bin_1;
        jac_0 = jac_1;
    }
    *n_0 = normalize(cross(bin_0, tang_0));
    *foam_0 = jac_0;
    return pos_0;
}

float hash21_0(float2 p_1)
{
    float _S10 = p_1.x;
    float3 q_0 = fract(float3(_S10, p_1.y, _S10) * float3(0.1031000018119812f) );
    float3 q_1 = q_0 + float3(dot(q_0, q_0.yzx + float3(33.330001831054688f) )) ;
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(float2 p_2)
{
    float2 i_1 = floor(p_2);
    float2 f_0 = fract(p_2);
    float2 u_0 = f_0 * f_0 * (float2(3.0f)  - float2(2.0f)  * f_0);
    float _S11 = u_0.x;
    return mix(mix(hash21_0(i_1), hash21_0(i_1 + float2(1.0f, 0.0f)), _S11), mix(hash21_0(i_1 + float2(0.0f, 1.0f)), hash21_0(i_1 + float2(1.0f, 1.0f)), _S11), u_0.y);
}

float2 rot_0(float2 p_3, float a_0)
{
    float c_2 = cos(a_0);
    float s_1 = sin(a_0);
    float _S12 = p_3.x;
    float _S13 = p_3.y;
    return float2(c_2 * _S12 - s_1 * _S13, s_1 * _S12 + c_2 * _S13);
}

float fbm_0(float2 p_4)
{
    float2 _S14 = p_4;
    int i_2 = int(0);
    float a_1 = 0.5f;
    float s_2 = 0.0f;
    for(;;)
    {
        if(i_2 < int(5))
        {
        }
        else
        {
            break;
        }
        float s_3 = s_2 + a_1 * vnoise_0(_S14);
        float2 _S15 = rot_0(_S14, 0.5f) * float2(2.0199999809265137f)  + float2(17.0f) ;
        float a_2 = a_1 * 0.5f;
        int _S16 = i_2 + int(1);
        _S14 = _S15;
        i_2 = _S16;
        a_1 = a_2;
        s_2 = s_3;
    }
    return s_2;
}

float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float3 ro_0 = float3(0.0f, 2.4000000953674316f, 0.0f);
    float3 rd_0 = normalize(float3(uv_0.x, uv_0.y - 0.2199999988079071f, 1.2000000476837158f));
    float3 sun_0 = normalize(float3(0.30000001192092896f, 0.34999999403953552f, 1.0f));
    float3 _S17 = float3(0.80000001192092896f, 0.85000002384185791f, 0.89999997615814209f);
    float3 _S18 = float3(0.25f, 0.5f, 0.85000002384185791f);
    float _S19 = rd_0.y;
    float3 sky_0 = mix(_S17, _S18, float3(saturate(_S19 * 2.0f)) ) + float3(1.0f, 0.89999997615814209f, 0.69999998807907104f) * float3(pow(saturate(dot(rd_0, sun_0)), 200.0f)) ;
    if(_S19 > -0.004999999888241291f)
    {
        return float4(gammaOut_0(sky_0), 1.0f);
    }
    float prev_0 = 0.0f;
    float3 p_5 = ro_0;
    int i_3 = int(0);
    float t_1 = 0.0f;
    for(;;)
    {
        if(i_3 < int(80))
        {
        }
        else
        {
            break;
        }
        float3 p_6 = ro_0 + rd_0 * float3(t_1) ;
        thread float3 n_1;
        thread float f_1;
        float diff_0 = p_6.y - gerstner_0(p_6.xz, time_0, &n_1, &f_1).y;
        if(diff_0 < 0.0f)
        {
            float t_2 = prev_0 + (t_1 - prev_0) * 0.5f;
            p_5 = ro_0 + rd_0 * float3(t_2) ;
            t_1 = t_2;
            break;
        }
        float t_3 = t_1 + max(diff_0 * 0.5f, 0.019999999552965164f + t_1 * 0.0099999997764825821f);
        int _S20 = i_3 + int(1);
        prev_0 = t_1;
        t_1 = t_3;
        p_5 = p_6;
        i_3 = _S20;
    }
    float2 _S21 = p_5.xz;
    thread float3 n_2;
    thread float foam_1;
    float3 _S22 = gerstner_0(_S21, time_0, &n_2, &foam_1);
    float3 v_0 = - rd_0;
    return float4(gammaOut_0(mix(mix(mix(float3(0.0f, 0.18000000715255737f, 0.2800000011920929f) + float3(0.0f, 0.25f, 0.25f) * float3(saturate(p_5.y * 0.80000001192092896f + 0.30000001192092896f)) , mix(_S17, _S18, float3(saturate(reflect(rd_0, n_2).y * 2.0f)) ), float3((0.019999999552965164f + 0.98000001907348633f * pow(1.0f - saturate(dot(n_2, v_0)), 5.0f))) ) + float3(pow(saturate(dot(reflect(- sun_0, n_2), v_0)), 180.0f))  * float3(1.0f, 0.94999998807907104f, 0.80000001192092896f) * float3(2.0f) , float3(0.89999997615814209f, 0.94999998807907104f, 0.94999998807907104f), float3((smoothstep(0.55000001192092896f, 0.94999998807907104f, foam_1 + 0.15000000596046448f * fbm_0(_S21 * float2(3.0f) )) * 0.80000001192092896f)) ), sky_0, float3((1.0f - exp(-0.0020000000949949026f * t_1 * t_1))) )), 1.0f);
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
    Uniforms_0 constant* u_1;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_2 [[position]], Uniforms_0 constant* u_2 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_1 = u_2;
    float _S23 = pos_2.x;
    float _S24;
    if((u_2->flipY_0) > 0.5f)
    {
        _S24 = (&kernelContext_0)->u_1->resolution_0.y - pos_2.y;
    }
    else
    {
        _S24 = pos_2.y;
    }
    pixelOutput_0 _S25 = { shade_0(float2(_S23, _S24), (&kernelContext_0)->u_1->resolution_0, (&kernelContext_0)->u_1->time_1) };
    return _S25;
}

