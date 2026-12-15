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
float saturate_0(float x_0)
{
    return clamp(x_0, 0.0, 1.0);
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

float knotSdf_0(vec3 p_1, float t_0)
{
    vec3 _S3 = p_1;
    _S3.xz = rot_0(p_1.xz, t_0 * 0.40000000596046448);
    _S3.xy = rot_0(_S3.xy, 0.5);
    vec2 q_0 = abs(rot_0(vec2(length(_S3.xz) - 1.0, _S3.y), (atan((_S3.z),(_S3.x))) * 1.5)) - 0.18000000715255737;
    return (length(max(q_0, vec2(0.0))) + min(max(q_0.x, q_0.y), 0.0) - 0.11999999731779099) * 0.60000002384185791;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    float hit_0;
    vec2 uv_1 = (2.0 * fragCoord_0 - res_0) / res_0.y;
    const vec3 ro_1 = vec3(0.0, 1.2999999523162842, 3.2000000476837158);
    vec3 rd_0 = lookDir_0(ro_1, vec3(0.0, 0.0, 0.0), camRay_0(uv_1, 1.8999999761581421));
    vec3 bg_0 = mix(vec3(0.98000001907348633, 0.93000000715255737, 0.81999999284744263), vec3(0.85000002384185791, 0.77999997138977051, 0.92000001668930054), vec3(uv_1.y * 0.5 + 0.5));
    int i_0 = 0;
    float d_0 = 0.0;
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
        float h_0 = knotSdf_0(ro_1 + rd_0 * d_0, time_1);
        if(h_0 < 0.0010000000474974513)
        {
            hit_0 = 1.0;
            break;
        }
        float d_1 = d_0 + h_0;
        if(d_1 > 12.0)
        {
            hit_0 = 0.0;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + 1;
        d_0 = d_1;
    }
    if(hit_0 < 0.5)
    {
        return vec4(bg_0, 1.0);
    }
    vec3 p_2 = ro_1 + rd_0 * d_0;
    const vec3 _S4 = vec3(0.0020000000949949026, 0.0, 0.0);
    const vec3 _S5 = vec3(0.0, 0.0020000000949949026, 0.0);
    const vec3 _S6 = vec3(0.0, 0.0, 0.0020000000949949026);
    vec3 n_0 = normalize(vec3(knotSdf_0(p_2 + _S4, time_1) - knotSdf_0(p_2 - _S4, time_1), knotSdf_0(p_2 + _S5, time_1) - knotSdf_0(p_2 - _S5, time_1), knotSdf_0(p_2 + _S6, time_1) - knotSdf_0(p_2 - _S6, time_1)));
    vec3 l_0 = normalize(vec3(-0.5, 0.80000001192092896, 0.60000002384185791));
    float ndl_0 = dot(n_0, l_0) * 0.5 + 0.5;
    float band_0;
    if(ndl_0 < 0.34999999403953552)
    {
        band_0 = 0.34999999403953552;
    }
    else
    {
        if(ndl_0 < 0.60000002384185791)
        {
            d_0 = 0.64999997615814209;
        }
        else
        {
            if(ndl_0 < 0.81999999284744263)
            {
                d_0 = 0.87999999523162842;
            }
            else
            {
                d_0 = 1.0;
            }
        }
        band_0 = d_0;
    }
    vec3 _S7 = - rd_0;
    float _S8 = dot(n_0, _S7);
    vec3 col_0 = mix(mix(vec3(0.94999998807907104, 0.44999998807907104, 0.20000000298023224) * band_0, vec3(1.0, 0.97000002861022949, 0.89999997615814209), vec3(step(0.5, pow(saturate_0(dot(reflect(- l_0, n_0), _S7)), 40.0)))), vec3(1.0, 0.85000002384185791, 0.60000002384185791), vec3(step(0.69999998807907104, (1.0 - saturate_0(_S8)) * step(0.5, ndl_0)) * 0.60000002384185791));
    i_0 = 0;
    float edge_0 = 0.0;
    for(;;)
    {
        if(i_0 < 4)
        {
        }
        else
        {
            break;
        }
        float a_1 = float(i_0) * 3.1415927410125732 * 0.5;
        float edge_1 = edge_0 + knotSdf_0(p_2 + vec3(cos(a_1), sin(a_1), 0.0) * 0.012000000104308128, time_1);
        i_0 = i_0 + 1;
        edge_0 = edge_1;
    }
    float ink_0 = smoothstep(0.0040000001899898052, 0.012000000104308128, edge_0 - 4.0 * knotSdf_0(p_2, time_1));
    return vec4(mix(col_0, vec3(0.079999998211860657, 0.05000000074505806, 0.10000000149011612), vec3(saturate_0(ink_0 * 3.0) * step(0.34999999403953552, _S8) * 0.0 + saturate_0(ink_0))), 1.0);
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

