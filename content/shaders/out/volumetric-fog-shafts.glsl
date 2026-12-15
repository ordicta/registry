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

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

float sdBox3_0(vec3 p_0, vec3 b_0)
{
    vec3 q_0 = abs(p_0) - b_0;
    return length(max(q_0, vec3(0.0))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0);
}

float hallSdf_0(vec3 p_1, float t_0, out float id_0)
{
    float d_0 = p_1.y;
    id_0 = 0.0;
    vec3 q_1 = p_1;
    q_1[0] = modf1_0(p_1.x + 1.5, 3.0) - 1.5;
    float pil_0 = sdBox3_0(q_1 - vec3(0.0, 1.5, -1.5), vec3(0.25, 1.5, 0.25));
    float d_1;
    if(pil_0 < d_0)
    {
        id_0 = 1.0;
        d_1 = pil_0;
    }
    else
    {
        d_1 = d_0;
    }
    float wall_0 = p_1.z + 3.0;
    if(wall_0 < d_1)
    {
        id_0 = 2.0;
        d_1 = wall_0;
    }
    else
    {
    }
    float sp_0 = length(p_1 - vec3(0.80000001192092896, 0.44999998807907104, 1.2000000476837158)) - 0.44999998807907104;
    if(sp_0 < d_1)
    {
        id_0 = 3.0;
        d_1 = sp_0;
    }
    else
    {
    }
    return d_1;
}

float windowLight_0(vec3 p_2, vec3 l_0)
{
    vec3 w_0 = p_2 + l_0 * ((-3.0 - p_2.z) / min(l_0.z, -0.0099999997764825821));
    float _S1 = w_0.y;
    return step(modf1_0(w_0.x + 0.75, 1.5), 0.80000001192092896) * step(0.80000001192092896, _S1) * step(_S1, 2.5999999046325684);
}

float hash21_0(vec2 p_3)
{
    float _S2 = p_3.x;
    vec3 q_2 = fract(vec3(_S2, p_3.y, _S2) * 0.1031000018119812);
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.x + q_3.y) * q_3.z);
}

float hash31_0(vec3 p_4)
{
    vec3 _S3 = fract(p_4 * 0.31830990314483643 + 0.10000000149011612) * 17.0;
    float _S4 = _S3.x;
    float _S5 = _S3.y;
    float _S6 = _S3.z;
    return fract(_S4 * _S5 * _S6 * (_S4 + _S5 + _S6));
}

float vnoise3_0(vec3 p_5)
{
    vec3 i_0 = floor(p_5);
    vec3 f_1 = fract(p_5);
    vec3 u_1 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S7 = u_1.x;
    float _S8 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3(1.0, 0.0, 0.0)), _S7), mix(hash31_0(i_0 + vec3(0.0, 1.0, 0.0)), hash31_0(i_0 + vec3(1.0, 1.0, 0.0)), _S7), _S8), mix(mix(hash31_0(i_0 + vec3(0.0, 0.0, 1.0)), hash31_0(i_0 + vec3(1.0, 0.0, 1.0)), _S7), mix(hash31_0(i_0 + vec3(0.0, 1.0, 1.0)), hash31_0(i_0 + vec3(1.0, 1.0, 1.0)), _S7), _S8), u_1.z);
}

float fbm3_0(vec3 p_6)
{
    vec3 _S9 = p_6;
    int i_1 = 0;
    float a_0 = 0.5;
    float s_0 = 0.0;
    for(;;)
    {
        if(i_1 < 5)
        {
        }
        else
        {
            break;
        }
        float s_1 = s_0 + a_0 * vnoise3_0(_S9);
        vec3 _S10 = _S9 * 2.0299999713897705 + 11.699999809265137;
        float a_1 = a_0 * 0.5;
        int _S11 = i_1 + 1;
        _S9 = _S10;
        i_1 = _S11;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

vec3 tonemap_0(vec3 c_1)
{
    vec3 _S12 = max(c_1, vec3(0.0));
    return _S12 / (1.0 + _S12);
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec3 ro_1 = vec3(sin(time_1 * 0.15000000596046448) * 0.60000002384185791, 1.2000000476837158, 5.5);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 1.1000000238418579, 0.0), camRay_0((2.0 * fragCoord_0 - res_0) / res_0.y, 1.6000000238418579));
    float id_1 = -1.0;
    int i_2 = 0;
    float d_2 = 0.0;
    for(;;)
    {
        if(i_2 < 90)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float h_0 = hallSdf_0(ro_1 + rd_0 * d_2, time_1, id_1);
        if(h_0 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_3 = d_2 + h_0;
        if(d_3 > 20.0)
        {
            hit_0 = 0.0;
            d_2 = d_3;
            break;
        }
        i_2 = i_2 + 1;
        d_2 = d_3;
    }
    vec3 l_1 = normalize(vec3(-0.34999999403953552, 0.25, -1.0));
    const vec3 _S13 = vec3(0.019999999552965164, 0.019999999552965164, 0.029999999329447746);
    float trans_0;
    vec3 col_0;
    if(hit_0 > 0.5)
    {
        vec3 p_7 = ro_1 + rd_0 * d_2;
        const vec3 _S14 = vec3(0.0020000000949949026, 0.0, 0.0);
        float dummy_0;
        float _S15 = hallSdf_0(p_7 + _S14, time_1, dummy_0);
        float _S16 = hallSdf_0(p_7 - _S14, time_1, dummy_0);
        float _S17 = _S15 - _S16;
        const vec3 _S18 = vec3(0.0, 0.0020000000949949026, 0.0);
        float _S19 = hallSdf_0(p_7 + _S18, time_1, dummy_0);
        float _S20 = hallSdf_0(p_7 - _S18, time_1, dummy_0);
        float _S21 = _S19 - _S20;
        const vec3 _S22 = vec3(0.0, 0.0, 0.0020000000949949026);
        float _S23 = hallSdf_0(p_7 + _S22, time_1, dummy_0);
        float _S24 = hallSdf_0(p_7 - _S22, time_1, dummy_0);
        vec3 n_0 = normalize(vec3(_S17, _S21, _S23 - _S24));
        if(id_1 < 0.5)
        {
            col_0 = mix(vec3(0.30000001192092896, 0.2800000011920929, 0.25999999046325684), vec3(0.40000000596046448, 0.37999999523162842, 0.34999999403953552), vec3(modf1_0(floor(p_7.x) + floor(p_7.z), 2.0)));
        }
        else
        {
            if(id_1 < 1.5)
            {
                col_0 = vec3(0.55000001192092896, 0.5, 0.44999998807907104);
            }
            else
            {
                if(id_1 < 2.5)
                {
                    col_0 = vec3(0.34999999403953552, 0.33000001311302185, 0.31999999284744263);
                }
                else
                {
                    col_0 = vec3(0.60000002384185791, 0.30000001192092896, 0.20000000298023224);
                }
            }
        }
        float _S25 = windowLight_0(p_7 + n_0 * 0.0099999997764825821, l_1) * saturate_1(dot(n_0, l_1) * 0.5 + 0.5);
        bool _S26;
        if(id_1 > 1.5)
        {
            _S26 = id_1 < 2.5;
        }
        else
        {
            _S26 = false;
        }
        if(_S26)
        {
            if((modf1_0(p_7.x + 0.75, 1.5)) < 0.80000001192092896)
            {
                _S26 = (p_7.y) > 0.80000001192092896;
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                _S26 = (p_7.y) < 2.5999999046325684;
            }
            else
            {
                _S26 = false;
            }
            if(_S26)
            {
                hit_0 = 6.0;
            }
            else
            {
                hit_0 = 0.10000000149011612;
            }
            trans_0 = hit_0;
        }
        else
        {
            trans_0 = _S25;
        }
        col_0 = col_0 * (0.079999998211860657 + 0.89999997615814209 * trans_0);
    }
    else
    {
        col_0 = _S13;
        d_2 = 20.0;
    }
    const vec3 _S27 = vec3(0.0, 0.0, 0.0);
    float _S28 = d_2 / 40.0;
    float _S29 = hash21_0(fragCoord_0);
    i_2 = 0;
    trans_0 = 1.0;
    vec3 fog_0 = _S27;
    for(;;)
    {
        if(i_2 < 40)
        {
        }
        else
        {
            break;
        }
        vec3 p_8 = ro_1 + rd_0 * ((float(i_2) + _S29) * _S28);
        float a_2 = 1.0 - exp(- (0.34999999403953552 * exp(- max(p_8.y, 0.0) * 0.5) * (0.80000001192092896 + 0.40000000596046448 * fbm3_0(p_8 * 0.80000001192092896 + time_1 * 0.05000000074505806))) * _S28);
        vec3 fog_1 = fog_0 + trans_0 * a_2 * (vec3(1.0, 0.85000002384185791, 0.60000002384185791) * windowLight_0(p_8, l_1) * 1.3999999761581421 + vec3(0.079999998211860657, 0.10000000149011612, 0.14000000059604645));
        float trans_1 = trans_0 * (1.0 - a_2);
        i_2 = i_2 + 1;
        trans_0 = trans_1;
        fog_0 = fog_1;
    }
    return vec4(gammaOut_0(tonemap_0(col_0 * trans_0 + fog_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S30 = gl_FragCoord.x;
    float _S31;
    if((u_0.flipY_0) > 0.5)
    {
        _S31 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S31 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S30, _S31), u_0.resolution_0, u_0.time_0);
    return;
}

