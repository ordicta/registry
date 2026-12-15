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

vec2 modf2_0(vec2 x_2, vec2 y_0)
{
    return x_2 - y_0 * floor(x_2 / y_0);
}

vec2 hexCell_0(vec2 p_1, out vec2 id_0)
{
    const vec2 s_0 = vec2(1.0, 1.7320507764816284);
    const vec2 _S2 = s_0 * 0.5;
    vec2 a_0 = modf2_0(p_1, s_0) - _S2;
    vec2 b_0 = modf2_0(p_1 - _S2, s_0) - _S2;
    vec2 gv_0;
    if((dot(a_0, a_0)) < (dot(b_0, b_0)))
    {
        gv_0 = a_0;
    }
    else
    {
        gv_0 = b_0;
    }
    id_0 = p_1 - gv_0;
    return gv_0;
}

float hexDist_0(vec2 p_2)
{
    vec2 _S3 = abs(p_2);
    return max(dot(_S3, normalize(vec2(1.0, 1.7320507764816284))), _S3.x);
}

float modf1_0(float x_3, float y_1)
{
    return x_3 - y_1 * floor(x_3 / y_1);
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S4 = max(c_0, vec3(0.0));
    return _S4 / (1.0 + _S4);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, 0.0, 3.4000000953674316);
    vec3 rd_0 = normalize(vec3(uv_0, -1.7999999523162842));
    vec3 _S5 = vec3(0.0099999997764825821, 0.014999999664723873, 0.029999999329447746) + 0.029999999329447746 * hash21_0(floor(fragCoord_0 / 2.0)) * step(0.98500001430511475, hash21_0(floor(uv_0 * 40.0)));
    float b_1 = dot(ro_0, rd_0);
    float _S6 = dot(ro_0, ro_0);
    float _S7 = b_1 * b_1;
    float h_0 = _S7 - (_S6 - 1.0);
    vec3 col_0;
    if((_S7 - _S6 + 0.090000003576278687) > 0.0)
    {
        col_0 = vec3(0.89999997615814209, 0.60000002384185791, 0.20000000298023224) * (0.60000002384185791 + 0.40000000596046448 * sin(time_1 * 5.0));
    }
    else
    {
        col_0 = _S5;
    }
    if(h_0 > 0.0)
    {
        vec3 p_3 = ro_0 + rd_0 * (- b_1 - sqrt(h_0));
        float fres_0 = pow(1.0 - saturate_1(dot(p_3, - rd_0)), 2.5);
        vec2 id_1;
        float edge_0 = smoothstep(0.41999998688697815, 0.5, hexDist_0(hexCell_0(vec2((atan((p_3.z),(p_3.x))) + time_1 * 0.10000000149011612, asin(clamp(p_3.y, -1.0, 1.0))) * 4.0, id_1)));
        int i_0 = 0;
        float energy_0 = 0.0;
        for(;;)
        {
            if(i_0 < 3)
            {
            }
            else
            {
                break;
            }
            float fi_0 = float(i_0);
            float _S8 = time_1 + fi_0 * 0.80000001192092896;
            float tt_0 = modf1_0(_S8, 2.4000000953674316);
            float ang_0 = acos(clamp(dot(p_3, normalize(vec3(sin(fi_0 * 2.0999999046325684 + floor(_S8 / 2.4000000953674316) * 1.7000000476837158), cos(fi_0 * 1.2999999523162842 + floor(_S8 / 2.4000000953674316)), 1.0))), -1.0, 1.0));
            float energy_1 = energy_0 + (smoothstep(0.25, 0.0, abs(ang_0 - tt_0 * 0.89999997615814209)) * (1.0 - tt_0 / 2.4000000953674316) + smoothstep(0.30000001192092896, 0.0, ang_0) * (1.0 - tt_0 / 2.4000000953674316) * 0.5);
            i_0 = i_0 + 1;
            energy_0 = energy_1;
        }
        const vec3 shield_0 = vec3(0.15000000596046448, 0.5, 1.0);
        col_0 = col_0 + shield_0 * (fres_0 * 0.89999997615814209 + edge_0 * (0.11999999731779099 + 0.25 * fres_0)) + mix(shield_0, vec3(0.60000002384185791, 0.89999997615814209, 1.0), vec3(0.5)) * energy_0 * (0.40000000596046448 + edge_0 * 1.2000000476837158) + vec3(0.05000000074505806, 0.10000000149011612, 0.20000000298023224) * 0.30000001192092896;
    }
    else
    {
    }
    return vec4(gammaOut_0(tonemap_0(col_0)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S9 = gl_FragCoord.x;
    float _S10;
    if((u_0.flipY_0) > 0.5)
    {
        _S10 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S10 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S9, _S10), u_0.resolution_0, u_0.time_0);
    return;
}

