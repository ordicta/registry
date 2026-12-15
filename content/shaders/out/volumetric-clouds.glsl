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

float hash31_0(vec3 p_1)
{
    vec3 _S2 = fract(p_1 * 0.31830990314483643 + 0.10000000149011612) * 17.0;
    float _S3 = _S2.x;
    float _S4 = _S2.y;
    float _S5 = _S2.z;
    return fract(_S3 * _S4 * _S5 * (_S3 + _S4 + _S5));
}

float vnoise3_0(vec3 p_2)
{
    vec3 i_0 = floor(p_2);
    vec3 f_0 = fract(p_2);
    vec3 u_1 = f_0 * f_0 * (3.0 - 2.0 * f_0);
    float _S6 = u_1.x;
    float _S7 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3(1.0, 0.0, 0.0)), _S6), mix(hash31_0(i_0 + vec3(0.0, 1.0, 0.0)), hash31_0(i_0 + vec3(1.0, 1.0, 0.0)), _S6), _S7), mix(mix(hash31_0(i_0 + vec3(0.0, 0.0, 1.0)), hash31_0(i_0 + vec3(1.0, 0.0, 1.0)), _S6), mix(hash31_0(i_0 + vec3(0.0, 1.0, 1.0)), hash31_0(i_0 + vec3(1.0, 1.0, 1.0)), _S6), _S7), u_1.z);
}

float fbm3_0(vec3 p_3)
{
    vec3 _S8 = p_3;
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
        float s_1 = s_0 + a_0 * vnoise3_0(_S8);
        vec3 _S9 = _S8 * 2.0299999713897705 + 11.699999809265137;
        float a_1 = a_0 * 0.5;
        int _S10 = i_1 + 1;
        _S8 = _S9;
        i_1 = _S10;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

float cloudDensity_0(vec3 p_4, float t_0)
{
    float h_0 = (p_4.y - 2.0) / 1.6000000238418579;
    bool _S11;
    if(h_0 < 0.0)
    {
        _S11 = true;
    }
    else
    {
        _S11 = h_0 > 1.0;
    }
    if(_S11)
    {
        return 0.0;
    }
    vec3 q_2 = p_4 * 0.55000001192092896 + vec3(t_0 * 0.079999998211860657, 0.0, t_0 * 0.029999999329447746);
    return saturate_1((fbm3_0(q_2) * 0.69999998807907104 + fbm3_0(q_2 * 2.7000000476837158) * 0.30000001192092896 - (0.43999999761581421 + 0.05000000074505806 * sin(t_0 * 0.10000000149011612))) * 5.0) * (smoothstep(0.0, 0.20000000298023224, h_0) * smoothstep(1.0, 0.55000001192092896, h_0));
}

float cloudLight_0(vec3 p_5, vec3 l_0, float t_1)
{
    int i_2 = 0;
    float hs_0 = 0.11999999731779099;
    float sum_0 = 0.0;
    for(;;)
    {
        if(i_2 < 6)
        {
        }
        else
        {
            break;
        }
        float sum_1 = sum_0 + cloudDensity_0(p_5 + l_0 * hs_0, t_1) * hs_0;
        float hs_1 = hs_0 * 1.7000000476837158;
        i_2 = i_2 + 1;
        hs_0 = hs_1;
        sum_0 = sum_1;
    }
    return exp(- sum_0 * 3.0);
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S12 = max(c_0, vec3(0.0));
    return _S12 / (1.0 + _S12);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, 0.5, 0.0);
    vec3 rd_0 = normalize(vec3(uv_0.x, uv_0.y + 0.44999998807907104, 1.2000000476837158));
    vec3 sun_0 = normalize(vec3(0.60000002384185791, 0.34999999403953552, 0.69999998807907104));
    float _S13 = rd_0.y;
    float _S14 = saturate_1(dot(rd_0, sun_0));
    vec3 sky_0 = mix(vec3(0.75, 0.85000002384185791, 0.94999998807907104), vec3(0.20000000298023224, 0.44999998807907104, 0.85000002384185791), vec3(saturate_1(_S13 * 1.2999999523162842))) + vec3(1.0, 0.89999997615814209, 0.69999998807907104) * pow(_S14, 64.0) * 0.60000002384185791;
    vec3 col_0;
    if(_S13 > 0.019999999552965164)
    {
        float t0_0 = 1.5 / _S13;
        float ds_0 = (3.0999999046325684 / _S13 - t0_0) / 48.0;
        const vec3 _S15 = vec3(0.0, 0.0, 0.0);
        float _S16 = hash21_0(fragCoord_0) * ds_0;
        float _S17 = 0.60000002384185791 + 0.80000001192092896 * pow(_S14, 8.0);
        int i_3 = 0;
        float trans_0 = 1.0;
        col_0 = _S15;
        for(;;)
        {
            if(i_3 < 48)
            {
            }
            else
            {
                break;
            }
            vec3 p_6 = ro_0 + rd_0 * (t0_0 + float(i_3) * ds_0 + _S16);
            float d_0 = cloudDensity_0(p_6, time_1);
            if(d_0 > 0.0010000000474974513)
            {
                float li_0 = cloudLight_0(p_6, sun_0, time_1);
                float a_2 = 1.0 - exp(- d_0 * ds_0 * 4.0);
                vec3 acc_0 = col_0 + trans_0 * a_2 * (vec3(1.0, 0.97000002861022949, 0.89999997615814209) * li_0 * _S17 * 1.5 + vec3(0.2199999988079071, 0.27000001072883606, 0.37999999523162842) * (0.34999999403953552 + 0.64999997615814209 * li_0));
                float trans_1 = trans_0 * (1.0 - a_2);
                if(trans_1 < 0.0099999997764825821)
                {
                    col_0 = acc_0;
                    trans_0 = trans_1;
                    break;
                }
                trans_0 = trans_1;
                col_0 = acc_0;
            }
            i_3 = i_3 + 1;
        }
        col_0 = mix(sky_0, col_0 + sky_0 * trans_0, vec3(exp(- t0_0 * 0.012000000104308128)));
    }
    else
    {
        col_0 = sky_0;
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S18 = gl_FragCoord.x;
    float _S19;
    if((u_0.flipY_0) > 0.5)
    {
        _S19 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S19 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S18, _S19), u_0.resolution_0, u_0.time_0);
    return;
}

