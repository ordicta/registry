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

vec3 camRay_0(vec2 uv_0, float fov_0)
{
    return normalize(vec3(uv_0, fov_0));
}

vec3 lookDir_0(vec3 ro_0, vec3 ta_0, vec3 c_0)
{
    vec3 f_0 = normalize(ta_0 - ro_0);
    vec3 r_0 = normalize(cross(vec3(0.0, 1.0, 0.0), f_0));
    return normalize(r_0 * c_0.x + cross(f_0, r_0) * c_0.y + f_0 * c_0.z);
}

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_1 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_1 * _S1 - s_0 * _S2, s_0 * _S1 + c_1 * _S2);
}

float sdBox3_0(vec3 p_1, vec3 b_0)
{
    vec3 q_0 = abs(p_1) - b_0;
    return length(max(q_0, vec3(0.0))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0);
}

float sdRoundBox_0(vec3 p_2, vec3 b_1, float r_1)
{
    vec3 q_1 = abs(p_2) - b_1;
    return length(max(q_1, vec3(0.0))) + min(max(q_1.x, max(q_1.y, q_1.z)), 0.0) - r_1;
}

float smin_0(float a_1, float b_2, float k_0)
{
    float h_0 = saturate_1(0.5 + 0.5 * (b_2 - a_1) / k_0);
    return mix(b_2, a_1, h_0) - k_0 * h_0 * (1.0 - h_0);
}

float csgScene_0(vec3 p_3, float t_0, out float id_0)
{
    float d_0 = p_3.y + 1.0;
    id_0 = 0.0;
    vec3 _S3 = p_3 - vec3(-1.3999999761581421, 0.0, 0.0);
    vec3 a_2 = _S3;
    a_2.xz = rot_0(_S3.xz, t_0 * 0.5);
    float _S4 = max(length(a_2) - 0.80000001192092896, - sdBox3_0(a_2, vec3(0.55000001192092896, 0.55000001192092896, 0.55000001192092896)));
    float d_1;
    if(_S4 < d_0)
    {
        id_0 = 1.0;
        d_1 = _S4;
    }
    else
    {
        d_1 = d_0;
    }
    vec3 _S5 = p_3 - vec3(0.10000000149011612, -0.10000000149011612, 0.0);
    vec3 b_3 = _S5;
    b_3.xz = rot_0(_S5.xz, - t_0 * 0.40000000596046448);
    float uni_0 = smin_0(sdRoundBox_0(b_3, vec3(0.44999998807907104, 0.44999998807907104, 0.44999998807907104), 0.079999998211860657), length(b_3 - vec3(0.44999998807907104, 0.44999998807907104, 0.0)) - 0.44999998807907104, 0.30000001192092896);
    if(uni_0 < d_1)
    {
        id_0 = 2.0;
        d_1 = uni_0;
    }
    else
    {
    }
    vec3 _S6 = p_3 - vec3(1.5, 0.0, 0.0);
    vec3 c_2 = _S6;
    c_2.xy = rot_0(_S6.xy, t_0 * 0.30000001192092896);
    float _S7 = max(length(c_2) - 0.80000001192092896, sdBox3_0(c_2, vec3(0.60000002384185791, 0.60000002384185791, 0.60000002384185791)));
    if(_S7 < d_1)
    {
        id_0 = 3.0;
        d_1 = _S7;
    }
    else
    {
    }
    return d_1;
}

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

vec3 gammaOut_0(vec3 c_3)
{
    return pow(saturate_0(c_3), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec3 ro_1 = vec3(sin(time_1 * 0.20000000298023224), 1.6000000238418579, 5.0);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, -0.10000000149011612, 0.0), camRay_0(uv_1, 1.7999999523162842));
    vec3 bg_0 = mix(vec3(0.15999999642372131, 0.17000000178813934, 0.2199999988079071), vec3(0.05000000074505806, 0.05000000074505806, 0.079999998211860657), vec3(uv_1.y * 0.5 + 0.5));
    float id_1;
    int i_0 = 0;
    float d_2 = 0.0;
    for(;;)
    {
        if(i_0 < 100)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float h_1 = csgScene_0(ro_1 + rd_0 * d_2, time_1, id_1);
        if(h_1 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_3 = d_2 + h_1;
        if(d_3 > 16.0)
        {
            hit_0 = 0.0;
            d_2 = d_3;
            break;
        }
        i_0 = i_0 + 1;
        d_2 = d_3;
    }
    if(hit_0 < 0.5)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 _S8 = ro_1 + rd_0 * d_2;
    float _S9 = csgScene_0(_S8, time_1, id_1);
    const vec3 _S10 = vec3(0.001500000013038516, 0.0, 0.0);
    float dummy_0;
    float _S11 = csgScene_0(_S8 + _S10, time_1, dummy_0);
    float _S12 = csgScene_0(_S8 - _S10, time_1, dummy_0);
    float _S13 = _S11 - _S12;
    const vec3 _S14 = vec3(0.0, 0.001500000013038516, 0.0);
    float _S15 = csgScene_0(_S8 + _S14, time_1, dummy_0);
    float _S16 = csgScene_0(_S8 - _S14, time_1, dummy_0);
    float _S17 = _S15 - _S16;
    const vec3 _S18 = vec3(0.0, 0.0, 0.001500000013038516);
    float _S19 = csgScene_0(_S8 + _S18, time_1, dummy_0);
    float _S20 = csgScene_0(_S8 - _S18, time_1, dummy_0);
    vec3 n_0 = normalize(vec3(_S13, _S17, _S19 - _S20));
    vec3 l_0 = normalize(vec3(0.5, 0.80000001192092896, 0.60000002384185791));
    vec3 alb_0;
    if(id_1 < 0.5)
    {
        alb_0 = mix(vec3(0.30000001192092896, 0.30000001192092896, 0.33000001311302185), vec3(0.40000000596046448, 0.40000000596046448, 0.43000000715255737), vec3(modf1_0(floor(_S8.x * 2.0) + floor(_S8.z * 2.0), 2.0)));
    }
    else
    {
        if(id_1 < 1.5)
        {
            alb_0 = vec3(0.89999997615814209, 0.34999999403953552, 0.25);
        }
        else
        {
            if(id_1 < 2.5)
            {
                alb_0 = vec3(0.30000001192092896, 0.75, 0.44999998807907104);
            }
            else
            {
                alb_0 = vec3(0.34999999403953552, 0.5, 0.89999997615814209);
            }
        }
    }
    float diff_0 = saturate_1(dot(n_0, l_0));
    float sh_0 = 1.0;
    i_0 = 0;
    float hh_0 = 0.029999999329447746;
    for(;;)
    {
        if(i_0 < 32)
        {
        }
        else
        {
            break;
        }
        float dd_0 = csgScene_0(_S8 + n_0 * 0.0099999997764825821 + l_0 * hh_0, time_1, dummy_0);
        float _S21 = min(sh_0, 10.0 * dd_0 / hh_0);
        float hh_1 = hh_0 + clamp(dd_0, 0.019999999552965164, 0.30000001192092896);
        bool _S22;
        if(_S21 < 0.0099999997764825821)
        {
            _S22 = true;
        }
        else
        {
            _S22 = hh_1 > 6.0;
        }
        if(_S22)
        {
            sh_0 = _S21;
            break;
        }
        int _S23 = i_0 + 1;
        sh_0 = _S21;
        i_0 = _S23;
        hh_0 = hh_1;
    }
    float spec_0 = pow(saturate_1(dot(reflect(- l_0, n_0), - rd_0)), 48.0);
    float _S24 = csgScene_0(_S8 + n_0 * 0.15000000596046448, time_1, dummy_0);
    float _S25 = saturate_1(sh_0);
    return vec4(gammaOut_0(mix(alb_0 * (0.15000000596046448 + 0.85000002384185791 * diff_0 * _S25) * (saturate_1(_S24 / 0.15000000596046448) * 0.5 + 0.5) + spec_0 * _S25 * 0.40000000596046448, bg_0, vec3(1.0 - exp(-0.0099999997764825821 * d_2 * d_2)))), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S26 = gl_FragCoord.x;
    float _S27;
    if((u_0.flipY_0) > 0.5)
    {
        _S27 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S27 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S26, _S27), u_0.resolution_0, u_0.time_0);
    return;
}

