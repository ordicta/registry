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

vec2 rot_0(vec2 p_0, float a_0)
{
    float c_0 = cos(a_0);
    float s_0 = sin(a_0);
    float _S1 = p_0.x;
    float _S2 = p_0.y;
    return vec2(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

float sdTorus_0(vec3 p_1, vec2 t_0)
{
    return length(vec2(length(p_1.xz) - t_0.x, p_1.y)) - t_0.y;
}

float mapT_0(vec3 p_2, float time_1)
{
    vec3 a_1 = p_2;
    a_1.xy = rot_0(p_2.xy, time_1 * 0.69999998807907104);
    a_1.yz = rot_0(a_1.yz, time_1 * 0.5);
    vec3 b_0 = p_2;
    b_0.yz = rot_0(p_2.yz, 1.5700000524520874 + time_1 * 0.60000002384185791);
    b_0.xz = rot_0(b_0.xz, time_1 * 0.40000000596046448);
    vec3 c_1 = p_2;
    c_1.xz = rot_0(p_2.xz, time_1 * 0.30000001192092896);
    c_1.xy = rot_0(c_1.xy, 1.5700000524520874 - time_1 * 0.80000001192092896);
    return min(min(sdTorus_0(a_1, vec2(1.0, 0.11999999731779099)), sdTorus_0(b_0, vec2(0.75, 0.11999999731779099))), sdTorus_0(c_1, vec2(0.5, 0.11999999731779099)));
}

vec3 gammaOut_0(vec3 c_2)
{
    return pow(saturate_0(c_2), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_2)
{
    float hit_0;
    vec2 uv_0 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_0 = vec3(0.0, 0.0, 3.5);
    vec3 rd_0 = normalize(vec3(uv_0, -1.7000000476837158));
    int i_0 = 0;
    float t_1 = 0.0;
    for(;;)
    {
        if(i_0 < 80)
        {
        }
        else
        {
            hit_0 = 0.0;
            break;
        }
        float d_0 = mapT_0(ro_0 + rd_0 * t_1, time_2);
        if(d_0 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float t_2 = t_1 + d_0;
        if(t_2 > 10.0)
        {
            hit_0 = 0.0;
            t_1 = t_2;
            break;
        }
        i_0 = i_0 + 1;
        t_1 = t_2;
    }
    vec3 _S3 = vec3(0.039999999105930328, 0.039999999105930328, 0.070000000298023224) + 0.05000000074505806 * uv_0.y;
    vec3 col_0;
    if(hit_0 > 0.5)
    {
        vec3 p_3 = ro_0 + rd_0 * t_1;
        const vec3 _S4 = vec3(0.0010000000474974513, 0.0, 0.0);
        const vec3 _S5 = vec3(0.0, 0.0010000000474974513, 0.0);
        const vec3 _S6 = vec3(0.0, 0.0, 0.0010000000474974513);
        vec3 n_0 = normalize(vec3(mapT_0(p_3 + _S4, time_2) - mapT_0(p_3 - _S4, time_2), mapT_0(p_3 + _S5, time_2) - mapT_0(p_3 - _S5, time_2), mapT_0(p_3 + _S6, time_2) - mapT_0(p_3 - _S6, time_2)));
        vec3 l_0 = normalize(vec3(0.5, 0.80000001192092896, 0.60000002384185791));
        col_0 = mix(vec3(0.10000000149011612, 0.079999998211860657, 0.059999998658895493), vec3(0.80000001192092896, 0.85000002384185791, 1.0), vec3(saturate_1(reflect(rd_0, n_0).y * 0.5 + 0.5))) * 0.69999998807907104 + vec3(1.0, 0.89999997615814209, 0.80000001192092896) * pow(saturate_1(dot(n_0, normalize(l_0 - rd_0))), 80.0) + 0.15000000596046448 * saturate_1(dot(n_0, l_0));
    }
    else
    {
        col_0 = _S3;
    }
    return vec4(gammaOut_0(col_0), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S7 = gl_FragCoord.x;
    float _S8;
    if((u_0.flipY_0) > 0.5)
    {
        _S8 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S8 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S7, _S8), u_0.resolution_0, u_0.time_0);
    return;
}

