#version 450
layout(row_major) uniform;
layout(row_major) buffer;
struct Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
};

layout(binding = 0)
layout(std140) uniform block_Uniforms_0
{
    vec2 resolution_0;
    float time_0;
    float flipY_0;
}u_0;
vec3 saturate_0(vec3 x_0)
{
    return clamp(x_0, vec3(0.0), vec3(1.0));
}

float saturate_1(float x_1)
{
    return clamp(x_1, 0.0, 1.0);
}

vec3 gammaOut_0(vec3 c_0)
{
    return pow(saturate_0(c_0), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec3 gerstner_0(vec2 p_0, float t_0, out vec3 n_0, out float foam_0)
{
    vec3 _S1 = vec3(p_0.x, 0.0, p_0.y);
    const vec3 _S2 = vec3(1.0, 0.0, 0.0);
    const vec3 _S3 = vec3(0.0, 0.0, 1.0);
    int i_0 = 0;
    vec3 pos_0 = _S1;
    vec3 tang_0 = _S2;
    vec3 bin_0 = _S3;
    float jac_0 = 0.0;
    for(;;)
    {
        if(i_0 < 4)
        {
        }
        else
        {
            break;
        }
        float fi_0 = float(i_0);
        float _S4 = fi_0 * 0.69999998807907104;
        float _S5 = _S4 + 0.30000001192092896;
        vec2 dir_0 = normalize(vec2(cos(_S5), sin(_S5)));
        float k_0 = 6.2831854820251465 / (6.0 / (1.0 + fi_0 * 0.80000001192092896));
        float amp_0 = 0.31999999284744263 / (1.0 + _S4);
        float ph_0 = k_0 * dot(dir_0, p_0) - sqrt(9.8000001907348633 * k_0) * t_0 * 0.80000001192092896;
        float c_1 = cos(ph_0);
        float s_0 = sin(ph_0);
        float _S6 = dir_0.x;
        float _S7 = dir_0.y;
        vec3 pos_1 = pos_0 + vec3(_S6 * 0.69999998807907104 * amp_0 * c_1, amp_0 * s_0, _S7 * 0.69999998807907104 * amp_0 * c_1);
        float _S8 = - _S6;
        float _S9 = _S8 * _S7 * 0.69999998807907104 * k_0 * amp_0 * s_0;
        vec3 tang_1 = tang_0 + vec3(_S8 * _S6 * 0.69999998807907104 * k_0 * amp_0 * s_0, _S6 * k_0 * amp_0 * c_1, _S9);
        vec3 bin_1 = bin_0 + vec3(_S9, _S7 * k_0 * amp_0 * c_1, - _S7 * _S7 * 0.69999998807907104 * k_0 * amp_0 * s_0);
        float jac_1 = jac_0 + 0.69999998807907104 * k_0 * amp_0 * s_0;
        i_0 = i_0 + 1;
        pos_0 = pos_1;
        tang_0 = tang_1;
        bin_0 = bin_1;
        jac_0 = jac_1;
    }
    n_0 = normalize(cross(bin_0, tang_0));
    foam_0 = jac_0;
    return pos_0;
}

float hash21_0(vec2 p_1)
{
    float _S10 = p_1.x;
    vec3 q_0 = fract(vec3(_S10, p_1.y, _S10) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_2)
{
    vec2 i_1 = floor(p_2);
    vec2 f_0 = fract(p_2);
    vec2 u_1 = f_0 * f_0 * (3.0 - 2.0 * f_0);
    float _S11 = u_1.x;
    return mix(mix(hash21_0(i_1), hash21_0(i_1 + vec2(1.0, 0.0)), _S11), mix(hash21_0(i_1 + vec2(0.0, 1.0)), hash21_0(i_1 + vec2(1.0, 1.0)), _S11), u_1.y);
}

vec2 rot_0(vec2 p_3, float a_0)
{
    float c_2 = cos(a_0);
    float s_1 = sin(a_0);
    float _S12 = p_3.x;
    float _S13 = p_3.y;
    return vec2(c_2 * _S12 - s_1 * _S13, s_1 * _S12 + c_2 * _S13);
}

float fbm_0(vec2 p_4)
{
    vec2 _S14 = p_4;
    int i_2 = 0;
    float a_1 = 0.5;
    float s_2 = 0.0;
    for(;;)
    {
        if(i_2 < 5)
        {
        }
        else
        {
            break;
        }
        float s_3 = s_2 + a_1 * vnoise_0(_S14);
        vec2 _S15 = rot_0(_S14, 0.5) * 2.0199999809265137 + 17.0;
        float a_2 = a_1 * 0.5;
        int _S16 = i_2 + 1;
        _S14 = _S15;
        i_2 = _S16;
        a_1 = a_2;
        s_2 = s_3;
    }
    return s_2;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, 2.4000000953674316, 0.0);
    vec3 rd_0 = normalize(vec3(uv_0.x, uv_0.y - 0.2199999988079071, 1.2000000476837158));
    vec3 sun_0 = normalize(vec3(0.30000001192092896, 0.34999999403953552, 1.0));
    const vec3 _S17 = vec3(0.80000001192092896, 0.85000002384185791, 0.89999997615814209);
    const vec3 _S18 = vec3(0.25, 0.5, 0.85000002384185791);
    float _S19 = rd_0.y;
    vec3 sky_0 = mix(_S17, _S18, vec3(saturate_1(_S19 * 2.0))) + vec3(1.0, 0.89999997615814209, 0.69999998807907104) * pow(saturate_1(dot(rd_0, sun_0)), 200.0);
    if(_S19 > -0.004999999888241291)
    {
        return vec4(gammaOut_0(sky_0), 1.0);
    }
    float prev_0 = 0.0;
    vec3 p_5 = ro_0;
    int i_3 = 0;
    float t_1 = 0.0;
    for(;;)
    {
        if(i_3 < 80)
        {
        }
        else
        {
            break;
        }
        vec3 p_6 = ro_0 + rd_0 * t_1;
        vec3 n_1;
        float f_1;
        float diff_0 = p_6.y - gerstner_0(p_6.xz, time_1, n_1, f_1).y;
        if(diff_0 < 0.0)
        {
            float t_2 = prev_0 + (t_1 - prev_0) * 0.5;
            p_5 = ro_0 + rd_0 * t_2;
            t_1 = t_2;
            break;
        }
        float t_3 = t_1 + max(diff_0 * 0.5, 0.019999999552965164 + t_1 * 0.0099999997764825821);
        int _S20 = i_3 + 1;
        prev_0 = t_1;
        t_1 = t_3;
        p_5 = p_6;
        i_3 = _S20;
    }
    vec2 _S21 = p_5.xz;
    vec3 n_2;
    float foam_1;
    vec3 _S22 = gerstner_0(_S21, time_1, n_2, foam_1);
    vec3 v_0 = - rd_0;
    return vec4(gammaOut_0(mix(mix(mix(vec3(0.0, 0.18000000715255737, 0.2800000011920929) + vec3(0.0, 0.25, 0.25) * saturate_1(p_5.y * 0.80000001192092896 + 0.30000001192092896), mix(_S17, _S18, vec3(saturate_1(reflect(rd_0, n_2).y * 2.0))), vec3(0.019999999552965164 + 0.98000001907348633 * pow(1.0 - saturate_1(dot(n_2, v_0)), 5.0))) + pow(saturate_1(dot(reflect(- sun_0, n_2), v_0)), 180.0) * vec3(1.0, 0.94999998807907104, 0.80000001192092896) * 2.0, vec3(0.89999997615814209, 0.94999998807907104, 0.94999998807907104), vec3(smoothstep(0.55000001192092896, 0.94999998807907104, foam_1 + 0.15000000596046448 * fbm_0(_S21 * 3.0)) * 0.80000001192092896)), sky_0, vec3(1.0 - exp(-0.0020000000949949026 * t_1 * t_1)))), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S23 = gl_FragCoord.x;
    float _S24;
    if((u_0.flipY_0) > 0.5)
    {
        _S24 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S24 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S23, _S24), u_0.resolution_0, u_0.time_0);
    return;
}

