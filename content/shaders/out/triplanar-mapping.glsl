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

float hash31_0(vec3 p_0)
{
    vec3 _S1 = fract(p_0 * 0.31830990314483643 + 0.10000000149011612) * 17.0;
    float _S2 = _S1.x;
    float _S3 = _S1.y;
    float _S4 = _S1.z;
    return fract(_S2 * _S3 * _S4 * (_S2 + _S3 + _S4));
}

float vnoise3_0(vec3 p_1)
{
    vec3 i_0 = floor(p_1);
    vec3 f_1 = fract(p_1);
    vec3 u_1 = f_1 * f_1 * (3.0 - 2.0 * f_1);
    float _S5 = u_1.x;
    float _S6 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3(1.0, 0.0, 0.0)), _S5), mix(hash31_0(i_0 + vec3(0.0, 1.0, 0.0)), hash31_0(i_0 + vec3(1.0, 1.0, 0.0)), _S5), _S6), mix(mix(hash31_0(i_0 + vec3(0.0, 0.0, 1.0)), hash31_0(i_0 + vec3(1.0, 0.0, 1.0)), _S5), mix(hash31_0(i_0 + vec3(0.0, 1.0, 1.0)), hash31_0(i_0 + vec3(1.0, 1.0, 1.0)), _S5), _S6), u_1.z);
}

float fbm3_0(vec3 p_2)
{
    vec3 _S7 = p_2;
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
        float s_1 = s_0 + a_0 * vnoise3_0(_S7);
        vec3 _S8 = _S7 * 2.0299999713897705 + 11.699999809265137;
        float a_1 = a_0 * 0.5;
        int _S9 = i_1 + 1;
        _S7 = _S8;
        i_1 = _S9;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float cliffSdf_0(vec3 p_3)
{
    return min(p_3.y + 1.0, length(p_3 * vec3(0.80000001192092896, 1.0, 0.89999997615814209)) - 1.2999999523162842 + (fbm3_0(p_3 * 1.6000000238418579) - 0.5) * 0.69999998807907104 + (fbm3_0(p_3 * 4.0) - 0.5) * 0.15000000596046448);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec2 hash22_0(vec2 p_4)
{
    float _S10 = p_4.x;
    vec3 q_0 = fract(vec3(_S10, p_4.y, _S10) * vec3(0.1031000018119812, 0.10300000011920929, 0.097300000488758087));
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

float hash21_0(vec2 p_5)
{
    float _S11 = p_5.x;
    vec3 q_2 = fract(vec3(_S11, p_5.y, _S11) * 0.1031000018119812);
    vec3 q_3 = q_2 + dot(q_2, q_2.yzx + 33.330001831054688);
    return fract((q_3.x + q_3.y) * q_3.z);
}

float vnoise_0(vec2 p_6)
{
    vec2 i_2 = floor(p_6);
    vec2 f_2 = fract(p_6);
    vec2 u_2 = f_2 * f_2 * (3.0 - 2.0 * f_2);
    float _S12 = u_2.x;
    return mix(mix(hash21_0(i_2), hash21_0(i_2 + vec2(1.0, 0.0)), _S12), mix(hash21_0(i_2 + vec2(0.0, 1.0)), hash21_0(i_2 + vec2(1.0, 1.0)), _S12), u_2.y);
}

vec2 rot_0(vec2 p_7, float a_2)
{
    float c_2 = cos(a_2);
    float s_2 = sin(a_2);
    float _S13 = p_7.x;
    float _S14 = p_7.y;
    return vec2(c_2 * _S13 - s_2 * _S14, s_2 * _S13 + c_2 * _S14);
}

float fbm_0(vec2 p_8)
{
    vec2 _S15 = p_8;
    int i_3 = 0;
    float a_3 = 0.5;
    float s_3 = 0.0;
    for(;;)
    {
        if(i_3 < 5)
        {
        }
        else
        {
            break;
        }
        float s_4 = s_3 + a_3 * vnoise_0(_S15);
        vec2 _S16 = rot_0(_S15, 0.5) * 2.0199999809265137 + 17.0;
        float a_4 = a_3 * 0.5;
        int _S17 = i_3 + 1;
        _S15 = _S16;
        i_3 = _S17;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

float stonePattern_0(vec2 uv_1)
{
    vec2 _S18 = floor(uv_1);
    vec2 _S19 = fract(uv_1);
    float md_0 = 8.0;
    float md2_0 = 8.0;
    float id_0 = 0.0;
    int y_0 = -1;
    for(;;)
    {
        if(y_0 <= 1)
        {
        }
        else
        {
            break;
        }
        float md_1 = md_0;
        float md2_1 = md2_0;
        float id_1 = id_0;
        int x_2 = -1;
        for(;;)
        {
            if(x_2 <= 1)
            {
            }
            else
            {
                break;
            }
            vec2 g_0 = vec2(float(x_2), float(y_0));
            vec2 _S20 = _S18 + g_0;
            vec2 r_1 = g_0 + hash22_0(_S20) - _S19;
            float d_0 = dot(r_1, r_1);
            if(d_0 < md_1)
            {
                float _S21 = hash21_0(_S20);
                float _S22 = md_1;
                md_1 = d_0;
                md2_1 = _S22;
                id_1 = _S21;
            }
            else
            {
                float md2_2;
                if(d_0 < md2_1)
                {
                    md2_2 = d_0;
                }
                else
                {
                    md2_2 = md2_1;
                }
                md2_1 = md2_2;
            }
            x_2 = x_2 + 1;
        }
        int _S23 = y_0 + 1;
        md_0 = md_1;
        md2_0 = md2_1;
        id_0 = id_1;
        y_0 = _S23;
    }
    return (0.44999998807907104 + 0.40000000596046448 * id_0) * (0.34999999403953552 + 0.64999997615814209 * smoothstep(0.0, 0.079999998211860657, sqrt(md2_0) - sqrt(md_0))) * (0.85000002384185791 + 0.30000001192092896 * fbm_0(uv_1 * 5.0));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    float a_5 = time_1 * 0.25;
    vec3 ro_1 = vec3(sin(a_5) * 4.0, 1.2999999523162842, cos(a_5) * 4.0);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0((2.0 * fragCoord_0 - res_0) / res_0.y, 1.7000000476837158));
    vec3 sky_0 = mix(vec3(0.69999998807907104, 0.75, 0.80000001192092896), vec3(0.30000001192092896, 0.44999998807907104, 0.69999998807907104), vec3(saturate_1(rd_0.y + 0.30000001192092896)));
    int i_4 = 0;
    float d_1 = 0.0;
    for(;;)
    {
        if(i_4 < 100)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float h_0 = cliffSdf_0(ro_1 + rd_0 * d_1);
        if(h_0 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_2 = d_1 + h_0 * 0.80000001192092896;
        if(d_2 > 14.0)
        {
            hit_0 = 0.0;
            d_1 = d_2;
            break;
        }
        i_4 = i_4 + 1;
        d_1 = d_2;
    }
    if(hit_0 < 0.5)
    {
        return vec4(gammaOut_0(sky_0), 1.0);
    }
    vec3 p_9 = ro_1 + rd_0 * d_1;
    const vec3 _S24 = vec3(0.0020000000949949026, 0.0, 0.0);
    const vec3 _S25 = vec3(0.0, 0.0020000000949949026, 0.0);
    const vec3 _S26 = vec3(0.0, 0.0, 0.0020000000949949026);
    vec3 n_0 = normalize(vec3(cliffSdf_0(p_9 + _S24) - cliffSdf_0(p_9 - _S24), cliffSdf_0(p_9 + _S25) - cliffSdf_0(p_9 - _S25), cliffSdf_0(p_9 + _S26) - cliffSdf_0(p_9 - _S26)));
    vec3 w_0 = pow(abs(n_0), vec3(4.0, 4.0, 4.0));
    vec3 w_1 = w_0 / (w_0.x + w_0.y + w_0.z);
    vec2 _S27 = p_9.xz;
    float _S28 = stonePattern_0(p_9.zy * 1.5) * w_1.x + stonePattern_0(_S27 * 1.5) * w_1.y + stonePattern_0(p_9.xy * 1.5) * w_1.z;
    bool _S29 = (p_9.y) < -0.99000000953674316;
    vec3 tint_0;
    if(_S29)
    {
        tint_0 = vec3(0.34999999403953552, 0.40000000596046448, 0.25);
    }
    else
    {
        tint_0 = vec3(0.62000000476837158, 0.51999998092651367, 0.41999998688697815);
    }
    float s_5;
    if(_S29)
    {
        s_5 = 0.60000002384185791 + 0.40000000596046448 * fbm_0(_S27 * 3.0);
    }
    else
    {
        s_5 = _S28;
    }
    return vec4(gammaOut_0(tint_0 * s_5 * 1.6000000238418579 * (0.25 + 0.85000002384185791 * saturate_1(dot(n_0, normalize(vec3(0.5, 0.80000001192092896, 0.30000001192092896)))))), 1.0);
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

