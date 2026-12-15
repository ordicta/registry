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

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float vnoise_0(vec2 p_1)
{
    vec2 i_0 = floor(p_1);
    vec2 f_0 = fract(p_1);
    vec2 u_1 = f_0 * f_0 * (3.0 - 2.0 * f_0);
    float _S2 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2(1.0, 0.0)), _S2), mix(hash21_0(i_0 + vec2(0.0, 1.0)), hash21_0(i_0 + vec2(1.0, 1.0)), _S2), u_1.y);
}

vec2 rot_0(vec2 p_2, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S3 = p_2.x;
    float _S4 = p_2.y;
    return vec2(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

float fbm_0(vec2 p_3)
{
    vec2 _S5 = p_3;
    int i_1 = 0;
    float a_1 = 0.5;
    float s_1 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_2 = s_1 + a_1 * vnoise_0(_S5);
        vec2 _S6 = rot_0(_S5, 0.5) * 2.0199999809265137 + 17.0;
        float a_2 = a_1 * 0.5;
        int _S7 = i_1 + 1;
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

float waterSurf_0(vec2 p_4, float t_0)
{
    return fbm_0(p_4 * 0.80000001192092896 + vec2(t_0 * 0.15000000596046448, t_0 * 0.10000000149011612)) * 0.5 + 0.15000000596046448 * sin(p_4.x * 3.0 + t_0) * sin(p_4.y * 2.2999999523162842 - t_0 * 0.69999998807907104);
}

float causticAt_0(vec2 p_5, float t_1)
{
    const vec2 _S8 = vec2(0.079999998211860657, 0.0);
    const vec2 _S9 = vec2(0.0, 0.079999998211860657);
    return pow(1.0 / (1.0 + max((waterSurf_0(p_5 + _S8, t_1) + waterSurf_0(p_5 - _S8, t_1) + waterSurf_0(p_5 + _S9, t_1) + waterSurf_0(p_5 - _S9, t_1) - 4.0 * waterSurf_0(p_5, t_1)) / 0.006399999838322401, -0.94999998807907104) * 0.60000002384185791 + 0.60000002384185791), 4.0) * 1.5;
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S10 = max(c_1, vec3(0.0));
    return _S10 / (1.0 + _S10);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, -3.0, 0.0);
    vec3 rd_0 = normalize(vec3(uv_0.x, 1.1000000238418579, uv_0.y + 0.20000000298023224));
    vec3 sun_0 = normalize(vec3(0.20000000298023224, 1.0, 0.30000001192092896));
    const vec3 water_0 = vec3(0.0, 0.2199999988079071, 0.34999999403953552);
    const vec3 _S11 = water_0 * 0.40000000596046448;
    float _S12 = rd_0.y;
    vec3 col_0;
    if(_S12 > 0.0099999997764825821)
    {
        float t_2 = 3.0 / _S12;
        col_0 = ro_0 + rd_0 * t_2;
        float t_3 = t_2;
        int i_2 = 0;
        for(;;)
        {
            if(i_2 < 3)
            {
            }
            else
            {
                break;
            }
            float t_4 = (waterSurf_0(col_0.xz, time_1) * 0.30000001192092896 - -3.0) / _S12;
            vec3 _S13 = ro_0 + rd_0 * t_4;
            int _S14 = i_2 + 1;
            col_0 = _S13;
            t_3 = t_4;
            i_2 = _S14;
        }
        vec2 _S15 = col_0.xz;
        const vec2 _S16 = vec2(0.05000000074505806, 0.0);
        const vec2 _S17 = vec2(0.0, 0.05000000074505806);
        vec2 grad_0 = vec2(waterSurf_0(_S15 + _S16, time_1) - waterSurf_0(_S15 - _S16, time_1), waterSurf_0(_S15 + _S17, time_1) - waterSurf_0(_S15 - _S17, time_1)) * 0.30000001192092896 / 0.10000000149011612;
        vec3 n_0 = normalize(vec3(- grad_0.x, 1.0, - grad_0.y));
        vec3 rr_0 = refract(rd_0, - n_0, 1.3329999446868896);
        vec3 above_0;
        if((dot(rr_0, rr_0)) < 0.0099999997764825821)
        {
            above_0 = vec3(0.40000000596046448, 0.69999998807907104, 0.80000001192092896);
        }
        else
        {
            above_0 = mix(vec3(0.25, 0.55000001192092896, 0.75), vec3(0.05000000074505806, 0.25, 0.60000002384185791), vec3(saturate_1(rr_0.y))) + vec3(8.0, 7.5, 6.0) * pow(saturate_1(dot(rr_0, sun_0)), 300.0);
        }
        vec3 col_1 = mix(above_0, water_0 * 0.60000002384185791, vec3((0.019999999552965164 + 0.98000001907348633 * pow(1.0 - saturate_1(dot(n_0, rd_0)), 4.0)) * 0.60000002384185791)) + causticAt_0(_S15, time_1) * vec3(0.60000002384185791, 0.89999997615814209, 0.85000002384185791) * 0.89999997615814209;
        i_2 = 1;
        float rays_0 = 0.0;
        for(;;)
        {
            if(i_2 <= 12)
            {
            }
            else
            {
                break;
            }
            float _S18 = float(i_2);
            vec3 q_2 = ro_0 + rd_0 * (t_3 * _S18 / 12.0);
            float rays_1 = rays_0 + causticAt_0(q_2.xz - sun_0.xz * q_2.y / sun_0.y * 0.0, time_1) * (1.0 - _S18 / 12.0);
            i_2 = i_2 + 1;
            rays_0 = rays_1;
        }
        col_0 = mix(water_0 * 0.34999999403953552, col_1 + rays_0 / 12.0 * vec3(0.25, 0.44999998807907104, 0.44999998807907104) * 0.80000001192092896, vec3(exp(- t_3 * 0.090000003576278687)));
    }
    else
    {
        col_0 = _S11;
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S19 = gl_FragCoord.x;
    float _S20;
    if((u_0.flipY_0) > 0.5)
    {
        _S20 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S20 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S19, _S20), u_0.resolution_0, u_0.time_0);
    return;
}

