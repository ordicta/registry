struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

fn palette_0( t_0 : f32,  a_1 : vec3<f32>,  b_0 : vec3<f32>,  c_1 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_1 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_1 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S3 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S3, _S3, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn tonemap_0( c_2 : vec3<f32>) -> vec3<f32>
{
    var _S4 : vec3<f32> = max(c_2, vec3<f32>(0.0f));
    return _S4 / (vec3<f32>(1.0f) + _S4);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S5 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const _S6 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.019999999552965164f);
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S6;
    loop
    {
        if((i_0 < i32(3)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var q_0 : vec2<f32> = rot_0(_S5, time_1 * (0.20000000298023224f + fi_0 * 0.15000000596046448f));
        var col_1 : vec3<f32> = col_0 + rainbow_0(fi_0 * 0.30000001192092896f + time_1 * 0.05000000074505806f) * vec3<f32>(0.0060000000521540642f) / vec3<f32>((abs(length(q_0) - 0.80000001192092896f * abs(cos((3.0f + fi_0 * 2.0f) * atan2(q_0.y, q_0.x) * 0.5f))) + 0.004999999888241291f));
        i_0 = i_0 + i32(1);
        col_0 = col_1;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S7 : f32 = pos_0.x;
    var _S8 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S8 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S8 = pos_0.y;
    }
    var _S9 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S7, _S8), u_0.resolution_0, u_0.time_0) );
    return _S9;
}

