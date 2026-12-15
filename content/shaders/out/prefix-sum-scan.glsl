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
float modf1_0(float x_0, float y_0)
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

float hash21_0(vec2 p_0)
{
    float _S1 = p_0.x;
    vec3 q_0 = fract(vec3(_S1, p_0.y, _S1) * 0.1031000018119812);
    vec3 q_1 = q_0 + dot(q_0, q_0.yzx + 33.330001831054688);
    return fract((q_1.x + q_1.y) * q_1.z);
}

float scanValue_0(int i_0, int stage_0)
{
    int _S2 = 1 << stage_0;
    int k_0 = 0;
    float sum_0 = 0.0;
    for(;;)
    {
        if(k_0 < 32)
        {
        }
        else
        {
            break;
        }
        bool _S3;
        if(k_0 <= i_0)
        {
            _S3 = k_0 > (i_0 - _S2);
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            sum_0 = sum_0 + (0.20000000298023224 + 0.80000001192092896 * hash21_0(vec2(float(k_0), 7.0)));
        }
        k_0 = k_0 + 1;
    }
    return sum_0;
}

vec4 shade_0(vec2 fragCoord_0, vec2 res_0, float time_1)
{
    vec2 uv_0 = fragCoord_0 / res_0;
    int stage_1 = int(floor(modf1_0(time_1 * 0.69999998807907104, 8.0)));
    const vec3 col_0 = vec3(0.059999998658895493, 0.070000000298023224, 0.10000000149011612);
    float _S4 = uv_0.x;
    float _S5 = _S4 * 32.0;
    int i_1 = int(floor(_S5));
    float fx_0 = fract(_S5);
    bool src_0;
    if(fx_0 < 0.11999999731779099)
    {
        src_0 = true;
    }
    else
    {
        src_0 = fx_0 > 0.87999999523162842;
    }
    if(src_0)
    {
        return vec4(col_0, 1.0);
    }
    float _S6 = uv_0.y;
    vec3 col_1;
    if(_S6 > 0.56000000238418579)
    {
        float y_1 = (_S6 - 0.57999998331069946) / 0.37999999523162842;
        if(y_1 < (scanValue_0(i_1, 0) * 0.37999999523162842 / 0.37999999523162842))
        {
            src_0 = y_1 > 0.0;
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            col_1 = vec3(0.34999999403953552, 0.64999997615814209, 0.94999998807907104);
        }
        else
        {
            col_1 = col_0;
        }
    }
    else
    {
        if(_S6 < 0.5)
        {
            src_0 = _S6 > 0.059999998658895493;
        }
        else
        {
            src_0 = false;
        }
        if(src_0)
        {
            if(((_S6 - 0.079999998211860657) / 0.40000000596046448) < (scanValue_0(i_1, stage_1) / 17.0))
            {
                bool _S7 = stage_1 > 0;
                int off_0;
                if(_S7)
                {
                    off_0 = 1 << (stage_1 - 1);
                }
                else
                {
                    off_0 = 0;
                }
                if(_S7)
                {
                    int _S8 = i_1 % (off_0 * 2);
                    src_0 = _S8 >= off_0;
                }
                else
                {
                    src_0 = false;
                }
                if(src_0)
                {
                    col_1 = vec3(0.94999998807907104, 0.60000002384185791, 0.20000000298023224);
                }
                else
                {
                    col_1 = vec3(0.34999999403953552, 0.85000002384185791, 0.55000001192092896);
                }
            }
            else
            {
                col_1 = col_0;
            }
        }
        else
        {
            col_1 = col_0;
        }
    }
    if((abs(_S6 - 0.52999997138977051)) < 0.0040000001899898052)
    {
        col_1 = vec3(0.30000001192092896, 0.30000001192092896, 0.34999999403953552);
    }
    float prog_0 = float(stage_1) / 5.0;
    if(_S6 < 0.035000000149011612)
    {
        if(_S4 < prog_0)
        {
            col_1 = vec3(0.94999998807907104, 0.75, 0.30000001192092896);
        }
        else
        {
            col_1 = vec3(0.15000000596046448, 0.15000000596046448, 0.18000000715255737);
        }
    }
    return vec4(col_1, 1.0);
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
    vec4 _S11 = shade_0(vec2(_S9, _S10), u_0.resolution_0, u_0.time_0);
    entryPointParam_fragMain_0 = _S11;
    return;
}

