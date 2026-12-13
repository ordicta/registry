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

fn mapG_0( p_1 : vec3<f32>) -> f32
{
    return (abs(dot(sin(p_1), cos(p_1.yzx))) - 0.20000000298023224f) * 0.5f;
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

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, time_1 * 0.80000001192092896f);
    var _S4 : vec3<f32> = normalize(vec3<f32>((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.2999999523162842f));
    var rd_0 : vec3<f32> = _S4;
    var _S5 : vec2<f32> = rot_0(_S4.xy, time_1 * 0.10000000149011612f);
    rd_0.x = _S5.x;
    rd_0.y = _S5.y;
    var i_0 : i32 = i32(0);
    var t_2 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(100)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var d_1 : f32 = mapG_0(ro_0 + rd_0 * vec3<f32>(t_2));
        if((d_1 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var t_3 : f32 = t_2 + d_1;
        if((t_3 > 20.0f))
        {
            hit_0 = 0.0f;
            t_2 = t_3;
            break;
        }
        i_0 = i_0 + i32(1);
        t_2 = t_3;
    }
    const _S6 : vec3<f32> = vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.05000000074505806f);
    var col_0 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_2 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_2);
        const _S7 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
        const _S8 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
        const _S9 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
        col_0 = mix(rainbow_0(p_2.z * 0.05000000074505806f + 0.30000001192092896f) * vec3<f32>((0.5f + 0.5f * dot(normalize(vec3<f32>(mapG_0(p_2 + _S7) - mapG_0(p_2 - _S7), mapG_0(p_2 + _S8) - mapG_0(p_2 - _S8), mapG_0(p_2 + _S9) - mapG_0(p_2 - _S9))), normalize(vec3<f32>(0.30000001192092896f, 0.80000001192092896f, -0.5f))))), _S6, vec3<f32>((1.0f - exp(-0.11999999731779099f * t_2))));
    }
    else
    {
        col_0 = _S6;
    }
    return vec4<f32>(gammaOut_0(col_0), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

