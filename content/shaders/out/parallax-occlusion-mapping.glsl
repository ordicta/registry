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

float modf1_0(float x_2, float y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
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

float brickH_0(vec2 uv_0)
{
    vec2 _S8 = uv_0 * vec2(4.0, 8.0);
    vec2 b_0 = _S8;
    b_0[0] = b_0[0] + modf1_0(floor(_S8.y), 2.0) * 0.5;
    vec2 f_1 = fract(b_0);
    float _S9 = f_1.x;
    float _S10 = f_1.y;
    return smoothstep(0.059999998658895493, 0.14000000059604645, min(min(_S9, 1.0 - _S9) * 2.0, min(_S10, 1.0 - _S10) * 4.0)) * (0.85000002384185791 + 0.15000000596046448 * fbm_0(uv_0 * 20.0));
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float sh_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    vec3 ro_0 = vec3(sin(time_1 * 0.30000001192092896) * 1.5, 1.6000000238418579, -1.0 + time_1 * 0.10000000149011612);
    vec3 rd_0 = normalize(vec3(uv_1.x, uv_1.y - 0.55000001192092896, 1.2000000476837158));
    float _S11 = rd_0.y;
    if(_S11 > -0.0099999997764825821)
    {
        return vec4(vec3(0.10000000149011612, 0.10000000149011612, 0.11999999731779099), 1.0);
    }
    float t_0 = -1.6000000238418579 / _S11;
    vec3 v_0 = - rd_0;
    vec2 tuv_0 = (ro_0 + rd_0 * t_0).xz * 0.5;
    vec2 delta_0 = - vec2(v_0.x, v_0.z) / max(v_0.y, 0.15000000596046448) * 0.11999999731779099 / 32.0;
    float h_0 = 1.0 - brickH_0(tuv_0);
    int i_2 = 0;
    float cur_0 = 0.0;
    vec2 cuv_0 = tuv_0;
    for(;;)
    {
        if(i_2 < 32)
        {
        }
        else
        {
            break;
        }
        if(cur_0 >= h_0)
        {
            break;
        }
        vec2 cuv_1 = cuv_0 + delta_0;
        float _S12 = 1.0 - brickH_0(cuv_1);
        float cur_1 = cur_0 + 0.03125;
        int _S13 = i_2 + 1;
        h_0 = _S12;
        i_2 = _S13;
        cur_0 = cur_1;
        cuv_0 = cuv_1;
    }
    vec2 prevUv_0 = cuv_0 - delta_0;
    float after_0 = h_0 - cur_0;
    vec2 fuv_0 = mix(cuv_0, prevUv_0, vec2(after_0 / (after_0 - (1.0 - brickH_0(prevUv_0) - cur_0 + 0.03125) + 9.9999997473787516e-06)));
    const vec2 _S14 = vec2(0.0040000001899898052, 0.0);
    const vec2 _S15 = vec2(0.0, 0.0040000001899898052);
    vec2 g_0 = vec2(brickH_0(fuv_0 + _S14) - brickH_0(fuv_0 - _S14), brickH_0(fuv_0 + _S15) - brickH_0(fuv_0 - _S15)) / 0.0080000003799796104;
    vec3 n_0 = normalize(vec3(- g_0.x * 0.11999999731779099 * 2.0, 1.0, - g_0.y * 0.11999999731779099 * 2.0));
    float bh_0 = brickH_0(fuv_0);
    float _S16 = fuv_0.y * 8.0;
    vec3 brick_0 = mix(vec3(0.55000001192092896, 0.20000000298023224, 0.11999999731779099), vec3(0.69999998807907104, 0.34999999403953552, 0.20000000298023224), vec3(hash21_0(floor(vec2(fuv_0.x * 4.0 + modf1_0(floor(_S16), 2.0) * 0.5, _S16))))) * (0.85000002384185791 + 0.30000001192092896 * fbm_0(fuv_0 * 30.0));
    const vec3 mortar_0 = vec3(0.55000001192092896, 0.52999997138977051, 0.5);
    vec3 alb_0;
    if(bh_0 < 0.5)
    {
        alb_0 = mortar_0;
    }
    else
    {
        alb_0 = brick_0;
    }
    vec3 l_0 = normalize(vec3(0.5, 0.69999998807907104, 0.40000000596046448));
    vec2 _S17 = l_0.xz / max(l_0.y, 0.10000000149011612) * 0.11999999731779099 / 12.0;
    i_2 = 1;
    vec2 suv_0 = fuv_0;
    for(;;)
    {
        if(i_2 <= 12)
        {
        }
        else
        {
            sh_0 = 1.0;
            break;
        }
        vec2 suv_1 = suv_0 + _S17;
        float _S18 = 1.0 - bh_0;
        if((brickH_0(suv_1)) > (bh_0 + _S18 * 0.0 + float(i_2) / 12.0 * _S18 + 0.019999999552965164))
        {
            sh_0 = 0.34999999403953552;
            break;
        }
        i_2 = i_2 + 1;
        suv_0 = suv_1;
    }
    return vec4(gammaOut_0(alb_0 * (0.25 + 0.85000002384185791 * saturate_1(dot(n_0, l_0)) * sh_0) * (1.0 - 0.60000002384185791 * (1.0 - exp(-0.029999999329447746 * t_0 * t_0)))), 1.0);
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

