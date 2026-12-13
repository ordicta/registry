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

vec3 skyCol_0(vec3 d_0, float time_1)
{
    float _S1 = time_1 * 0.30000001192092896;
    return (mix(vec3(0.89999997615814209, 0.60000002384185791, 0.40000000596046448), vec3(0.10000000149011612, 0.20000000298023224, 0.5), vec3(saturate_1(d_0.y * 0.5 + 0.5))) + vec3(1.0, 0.89999997615814209, 0.69999998807907104) * pow(saturate_1(dot(d_0, normalize(vec3(cos(_S1), 0.40000000596046448, sin(_S1))))), 40.0) * 2.0) * (0.85000002384185791 + 0.15000000596046448 * sin(d_0.x * 12.0 + time_1));
}

vec3 tonemap_0(vec3 c_0)
{
    vec3 _S2 = max(c_0, vec3(0.0));
    return _S2 / (1.0 + _S2);
}

vec3 gammaOut_0(vec3 c_1)
{
    return pow(saturate_0(c_1), vec3(0.4544999897480011, 0.4544999897480011, 0.4544999897480011));
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_2)
{
    const vec3 ro_0 = vec3(0.0, 0.0, 3.0);
    vec3 rd_0 = normalize(vec3((2.0 * fragCoord_0 - res_0) / res_0.y, -1.7999999523162842));
    float b_0 = dot(ro_0, rd_0);
    float h_0 = b_0 * b_0 - (dot(ro_0, ro_0) - 1.0);
    vec3 _S3 = skyCol_0(rd_0, time_2);
    vec3 col_0;
    if(h_0 > 0.0)
    {
        vec3 n_0 = normalize(ro_0 + rd_0 * (- b_0 - sqrt(h_0)));
        col_0 = mix(skyCol_0(refract(rd_0, n_0, 0.67000001668930054), time_2) * vec3(0.85000002384185791, 0.94999998807907104, 1.0), skyCol_0(reflect(rd_0, n_0), time_2), vec3(0.039999999105930328 + 0.95999997854232788 * pow(1.0 - saturate_1(dot(- rd_0, n_0)), 5.0)));
    }
    else
    {
        col_0 = _S3;
    }
    return vec4(gammaOut_0(tonemap_0(col_0 * 1.2000000476837158)), 1.0);
}

layout(location = 0)
out vec4 entryPointParam_fragMain_0;

void main()
{
    float _S4 = gl_FragCoord.x;
    float _S5;
    if((u_0.flipY_0) > 0.5)
    {
        _S5 = u_0.resolution_0.y - gl_FragCoord.y;
    }
    else
    {
        _S5 = gl_FragCoord.y;
    }
    entryPointParam_fragMain_0 = shade_0(vec2(_S4, _S5), u_0.resolution_0, u_0.time_0);
    return;
}

