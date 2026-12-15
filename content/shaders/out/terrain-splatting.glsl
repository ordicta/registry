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

float terrH_0(vec2 p_4)
{
    return fbm_0(p_4 * 0.34999999403953552) * 3.2000000476837158 + fbm_0(p_4 * 1.2999999523162842) * 0.5 - 1.3999999761581421;
}

vec3 splatMat_0(vec2 p_5, int k_0)
{
    if(k_0 == 0)
    {
        return mix(vec3(0.75999999046325684, 0.68000000715255737, 0.44999998807907104), vec3(0.87999999523162842, 0.81999999284744263, 0.60000002384185791), vec3(vnoise_0(p_5 * 18.0)));
    }
    if(k_0 == 1)
    {
        return mix(vec3(0.18000000715255737, 0.36000001430511475, 0.10000000149011612), vec3(0.36000001430511475, 0.51999998092651367, 0.15999999642372131), vec3(vnoise_0(p_5 * 30.0))) * (0.85000002384185791 + 0.30000001192092896 * vnoise_0(p_5 * 4.0));
    }
    if(k_0 == 2)
    {
        return mix(vec3(0.2800000011920929, 0.25, 0.23000000417232513), vec3(0.55000001192092896, 0.5, 0.44999998807907104), vec3(fbm_0(p_5 * 6.0 + fbm_0(p_5 * 2.0))));
    }
    return mix(vec3(0.85000002384185791, 0.87999999523162842, 0.94999998807907104), vec3(1.0, 1.0, 1.0), vec3(vnoise_0(p_5 * 12.0)));
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    float _S8 = time_1 * 0.60000002384185791;
    float _S9 = time_1 * 0.40000000596046448;
    vec3 ro_0 = vec3(_S8, 3.2000000476837158, _S9);
    ro_0[1] = max(3.2000000476837158, terrH_0(vec2(_S8, _S9)) + 1.5);
    vec3 rd_0 = normalize(vec3(uv_0.x, uv_0.y - 0.34999999403953552, 1.2999999523162842));
    vec3 sun_0 = normalize(vec3(0.5, 0.69999998807907104, -0.30000001192092896));
    vec3 sky_0 = mix(vec3(0.80000001192092896, 0.85000002384185791, 0.92000001668930054), vec3(0.34999999403953552, 0.55000001192092896, 0.85000002384185791), vec3(saturate_1(rd_0.y * 2.0)));
    int i_2 = 0;
    float t_0 = 0.05000000074505806;
    for(;;)
    {
        if(i_2 < 110)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        vec3 p_6 = ro_0 + rd_0 * t_0;
        float h_0 = p_6.y - terrH_0(p_6.xz);
        if(h_0 < (0.0020000000949949026 * t_0))
        {
            hit_0 = 1.0;
            break;
        }
        float t_1 = t_0 + (h_0 * 0.40000000596046448 + 0.004999999888241291 * t_0);
        if(t_1 > 50.0)
        {
            hit_0 = 0.0;
            t_0 = t_1;
            break;
        }
        i_2 = i_2 + 1;
        t_0 = t_1;
    }
    vec3 col_0;
    if(hit_0 > 0.5)
    {
        vec3 p_7 = ro_0 + rd_0 * t_0;
        vec2 _S10 = p_7.xz;
        const vec2 _S11 = vec2(0.029999999329447746, 0.0);
        const vec2 _S12 = vec2(0.0, 0.029999999329447746);
        vec3 n_0 = normalize(vec3(terrH_0(_S10 - _S11) - terrH_0(_S10 + _S11), 0.059999998658895493, terrH_0(_S10 - _S12) - terrH_0(_S10 + _S12)));
        float h_1 = p_7.y;
        float w0_0 = smoothstep(-0.20000000298023224, -0.69999998807907104, h_1);
        float w3_0 = smoothstep(1.0, 1.6000000238418579, h_1);
        float w2_0 = smoothstep(0.11999999731779099, 0.30000001192092896, 1.0 - n_0.y);
        vec4 w_0 = vec4(w0_0, 1.0, w2_0, w3_0);
        float _S13 = 1.0 - w3_0;
        w_0[1] = w_0[1] * ((1.0 - w0_0) * _S13);
        w_0[0] = w_0[0] * ((1.0 - w2_0) * _S13);
        vec4 _S14 = w_0 * w_0 * w_0;
        vec4 _S15 = _S14 / max(_S14.x + _S14.y + _S14.z + _S14.w, 9.9999997473787516e-05);
        w_0 = _S15;
        col_0 = mix((splatMat_0(_S10, 0) * _S15.x + splatMat_0(_S10, 1) * _S15.y + splatMat_0(_S10, 2) * _S15.z + splatMat_0(_S10, 3) * _S15.w) * (0.30000001192092896 + 0.80000001192092896 * saturate_1(dot(n_0, sun_0))), sky_0, vec3(1.0 - exp(-0.0030000000260770321 * t_0 * t_0)));
    }
    else
    {
        col_0 = sky_0;
    }
    return vec4(gammaOut_0(col_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S16 = gl_FragCoord.x;
    float _S17;
    if((u_0.flipY_0) > 0.5)
    {
        _S17 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S17 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S16, _S17), u_0.resolution_0, u_0.time_0);
    return;
}

